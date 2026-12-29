-- OrionCampus Modules 13-23 Full Mastery Upgrade & Complete 23/23 Lab Seed
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades Lessons M13-M23 to structured plain-English mastery lessons (~450-650 words each)
-- and seeds dedicated hands-on labs for every module M13-M23 (matching existing M16 slug).

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade Lessons M13 - M23 (Exact slugs matching 002_networking_course_seed.sql)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- Module 13: Network Security Fundamentals
    -- =========================================================================
    (
      13,
      'm13-network-security-fundamentals',
      'Network Security Fundamentals: Firewalls, IDS, IPS, and SIEM',
      $md$## Plain-English Overview

Building a fast network means very little if a stranger can walk in, steal company files, or shut down your servers. Network security is about adding sensible, layered protection around your routers, switches, servers, and users—without breaking everyday work. Before buying fancy tools, engineers learn three plain vocabulary words (**vulnerability**, **threat**, and **risk**) and understand how **firewalls**, **IDS**, **IPS**, and **SIEM** dashboards work together as a calm defensive team.

> **Simple Analogy:** Protecting a company network works just like protecting a bank building. Strong walls and locked doors decide who gets inside (**Firewall**). Motion cameras watch silently and buzz the guard desk (**IDS**). Automatic security gates slam shut the moment someone tries to force a door (**IPS**). And a central control room combines every camera feed and door swipe onto one timeline (**SIEM**) so guards spot coordinated break-ins immediately.

## How It Works Step-by-Step

1. **Separate vulnerability, threat, and risk.** A **vulnerability** is a weakness (like an unpatched router or an open port). A **threat** is anything that can cause harm (ransomware, a phishing email, or a power outage). **Risk** is the real-world chance that a threat uses a weakness to damage your business.
2. **Filter borders and zones with a Firewall.** Stateful firewalls track live connections and enforce rules deciding which IP addresses, ports, and apps may cross between the internet, DMZ, and private office LAN.
3. **Detect passively with IDS or block inline with IPS.** An **IDS** copies traffic from a switch mirror (SPAN) port and sends alerts without slowing traffic down. An **IPS** sits directly inside the traffic path and drops harmful packets automatically before they reach servers.
4. **Centralize visibility inside a SIEM.** Collecting firewall, switch, Windows, and cloud logs inside one searchable platform helps teams notice patterns—such as fifty failed logins across ten servers in sixty seconds.

| Defensive Control | Traffic Position | Primary Action | Everyday Analogy |
| --- | --- | --- | --- |
| **Firewall** | Inline at network borders | Permits or blocks traffic by policy rules | Locked front door & badge gate |
| **IDS** | Passive (mirrored copy) | Watches and raises alerts only | Motion camera & alarm chime |
| **IPS** | Inline in the packet path | Actively drops suspicious traffic | Automatic steel security gate |
| **SIEM** | Central log collector | Correlates alerts and builds incident timelines | Bank security control room |

## Real-World Commands / Configuration Example

Inspect a sample stateful firewall rule review and switch SPAN mirror setup used to feed a passive IDS sensor:

```text
# Cisco switch port mirroring (SPAN) copying staff traffic to an IDS sensor
Core-SW1(config)# monitor session 1 source vlan 10
Core-SW1(config)# monitor session 1 destination interface gigabitEthernet 0/24
Core-SW1(config)# end
Core-SW1# show monitor session 1

# Review firewall policy hit counts (watch for overly broad "permit any" lines)
Edge-FW1# show access-lists EDGE_INBOUND
10 permit tcp any host 203.0.113.10 eq 443 (14820 matches)
15 permit ip any 10.0.10.22 0.0.0.0 eq 445 (412 matches)  <-- Review immediately!
20 deny ip any any log (9034 matches)
```

> **Interview Tip:** Interviewers almost always ask: "What is the key difference between an **IDS** and an **IPS**?" Give a crisp two-part answer: an **IDS** is passive (sits out-of-band on a mirrored port and only alerts), whereas an **IPS** is inline (sits directly in the traffic path and can actively block attacks—though a bad rule can accidentally drop legitimate traffic too).$md$,
      '["A vulnerability is a weakness, a threat is a potential harm, and risk is the likelihood of damage.","Firewalls enforce stateful rules at borders between the internet, DMZ, and private office networks.","IDS monitors traffic passively and raises alerts; IPS sits inline and actively blocks malicious packets.","SIEM collects and correlates logs from firewalls, switches, and servers into one searchable timeline.","Defense in depth layers multiple simple controls so no single failure exposes the whole network."]'
    ),

    -- =========================================================================
    -- Module 14: Device Hardening & Access Control
    -- =========================================================================
    (
      14,
      'm14-device-hardening-and-access-control',
      'Device Hardening & Access Control: SSH, AAA, TACACS+, and RADIUS',
      $md$## Plain-English Overview

A single unlocked router can expose every VLAN, password, and customer route in your building. **Device hardening** simply means turning off unsafe legacy services, locking down physical and remote access, and replacing shared sticky-note passwords with individual traceable logins. Two core upgrades do most of the heavy lifting: moving from plain-text **Telnet** to encrypted **SSH**, and centralizing staff logins using **AAA** with **TACACS+** or **RADIUS**.

> **Simple Analogy:** Imagine ten office workers sharing one single brass key labeled "ADMIN." When someone quits—or accidentally locks the wrong door—you have no idea who did it, and you must replace every lock in the building. A modern badge system (**AAA**) checks each person's own badge, restricts which rooms they may enter, and writes down the exact minute they walked inside. **Telnet** is like shouting your password across a crowded hallway; **SSH** is passing a sealed, encrypted note.

## How It Works Step-by-Step

1. **Disable plain-text Telnet (TCP 23) and enable SSHv2 (TCP 22).** Telnet transmits usernames, passwords, and configs in readable text anyone capturing packets can steal. SSH encrypts the whole session from end to end.
2. **Apply essential baseline hardening.** Protect privileged mode with `enable secret` (strong hash instead of weak `enable password`), run `service password-encryption`, shut down unused physical ports, and set a clear login warning banner.
3. **Turn on AAA (Authentication, Authorization, Accounting).**
   - **Authentication:** Proves who you are (username + password or key).
   - **Authorization:** Controls which commands or networks you may access.
   - **Accounting:** Logs every login and command change for audits.
4. **Pick TACACS+ vs. RADIUS cleanly.** **TACACS+** (TCP 49) encrypts the *entire* packet and supports granular per-command control, making it ideal for router/switch admin logins. **RADIUS** (UDP 1812/1813) encrypts only the password and shines for Wi-Fi (802.1X) and VPN user logins.

| Protocol | Transport & Port | What Gets Encrypted | Best Real-World Fit |
| --- | --- | --- | --- |
| **Telnet** | `TCP 23` | Nothing (plain text!) | Never use in production |
| **SSHv2** | `TCP 22` | Entire remote session | Everyday secure router/switch CLI login |
| **TACACS+** | `TCP 49` | Entire AAA packet | Network engineer admin access & command auditing |
| **RADIUS** | `UDP 1812 / 1813` | Password field only | Wi-Fi 802.1X and remote VPN user logins |

## Real-World Commands / Configuration Example

Harden a Cisco IOS router with SSHv2, encrypted local fallback, and TACACS+ AAA accounting:

```text
Edge-R1(config)# hostname Edge-R1
Edge-R1(config)# ip domain-name orioncampus.local
Edge-R1(config)# crypto key generate rsa modulus 2048
Edge-R1(config)# ip ssh version 2
Edge-R1(config)# enable secret ReplaceWithStrongPass!23
Edge-R1(config)# service password-encryption
Edge-R1(config)# username emergency-admin secret BackupOnly!99
Edge-R1(config)# line vty 0 4
Edge-R1(config-line)# transport input ssh
Edge-R1(config-line)# login local
Edge-R1(config-line)# exec-timeout 10 0
Edge-R1(config-line)# exit

# Verify SSH and active AAA sessions
Edge-R1# show ip ssh
Edge-R1# show aaa sessions
```

> **Interview Tip:** A classic network-engineer question asks: "When should you pick **TACACS+** instead of **RADIUS**?" Answer clearly: choose **TACACS+** for managing network gear because it separates Authentication, Authorization, and Accounting—allowing exact per-command permissions and encrypting the entire packet over TCP 49. Choose **RADIUS** for large-scale Wi-Fi and VPN user access.$md$,
      '["Always replace plain-text Telnet (TCP 23) with encrypted SSHv2 (TCP 22) for remote device administration.","Use enable secret, service password-encryption, exec-timeout, and shut down unused physical ports as baseline hardening.","AAA provides Authentication (who you are), Authorization (what you can do), and Accounting (audit trail of changes).","TACACS+ (TCP 49) encrypts the full packet and checks individual CLI commands; RADIUS (UDP 1812/1813) fits Wi-Fi and VPN logins.","Always keep one tested local emergency account in case your central AAA server becomes unreachable."]'
    ),

    -- =========================================================================
    -- Module 15: Network Automation & SDN
    -- =========================================================================
    (
      15,
      'm15-network-automation-and-sdn',
      'Network Automation & SDN: Control Planes and Python Netmiko',
      $md$## Plain-English Overview

Configuring 3 switches by hand takes ten minutes and feels relaxing. Configuring 120 switches by hand invites copy-paste typos, forgotten VLANs, and late-night rollbacks. **Network Automation** and **SDN (Software-Defined Networking)** solve that scale problem cleanly. Automation uses small, repeatable scripts (often written in **Python** with **Netmiko**) to gather facts and push consistent changes safely, while **SDN** separates the smart decision-making brain from the fast packet-forwarding hardware.

> **Simple Analogy:** Imagine mailing 100 wedding invitations. Writing every envelope by hand takes all weekend and risks spelling errors (**manual CLI**). Using a clean mail-merge template prints all 100 neatly in two minutes (**Python Netmiko**). **SDN** goes one step further: instead of giving every delivery driver their own paper map to update separately, one central GPS dispatch center calculates the best routes and pushes instant updates to every truck at once.

## How It Works Step-by-Step

1. **Separate the Data Plane from the Control Plane.** Inside a traditional switch, the **data plane** is the fast hardware conveyor belt moving frames out ports, while the **control plane** is the software brain running OSPF, STP, and routing decisions.
2. **Centralize intelligence with an SDN Controller.** SDN moves control-plane logic into one central dashboard (such as Cisco Catalyst Center or OpenDaylight). Engineers describe the *policy* they want once, and the controller programs every switch consistently via APIs.
3. **Automate routine SSH tasks with Python + Netmiko.** Even on traditional Cisco or MikroTik boxes with no SDN controller, Netmiko signs in over SSH, runs read-only checks or config lines, and collects structured text outputs cleanly.
4. **Always follow safe automation habits.** Store passwords in environment variables (never hardcoded in scripts!), run read-only `show` checks first, test changes on **one** lab switch, and save backups before scaling to production.

| Approach | How Changes Happen | Best Fit | Biggest Benefit |
| --- | --- | --- | --- |
| **Manual CLI** | SSH into one device at a time | Labbing or emergency single-box fix | Full direct control |
| **Python + Netmiko** | One script loops safely over SSH | Backups, audits, bulk VLAN updates | Huge time savings, zero typos |
| **SDN Controller** | Central API / policy dashboard | Large campuses and cloud fabrics | Consistent policy & rapid rollout |

## Real-World Commands / Configuration Example

A clean, read-only Python Netmiko audit script that checks interface status across devices using an environment variable for the password:

```python
import os
from netmiko import ConnectHandler

switches = ["192.168.10.2", "192.168.10.3"]

for host in switches:
    device = {
        "device_type": "cisco_ios",
        "host": host,
        "username": os.environ["NETOPS_USER"],
        "password": os.environ["NETOPS_PASS"],
    }
    with ConnectHandler(**device) as conn:
        output = conn.send_command("show ip interface brief")
        print(f"=== {host} ===")
        print(output)
```

> **Interview Tip:** Interviewers love testing two ideas: "Explain **data plane** vs. **control plane**" (data plane forwards packets quickly; control plane builds the tables deciding *where* packets go), and "Will automation replace networking fundamentals?" Answer: **no**—scripts multiply whatever you tell them to do, so you must understand VLANs, routing, and ACLs deeply to prevent automating a mistake across 100 devices in seconds.$md$,
      '["The data plane forwards frames and packets fast; the control plane runs protocols and decides forwarding rules.","SDN centralizes the control plane into software controllers so engineers manage whole campuses through APIs.","Python with Netmiko automates repeatable SSH audits, backups, and config updates across multiple vendors.","Never hardcode passwords in scripts; load credentials from environment variables or secure vaults.","Test every automation script in read-only mode or on one lab device before rolling changes to production."]'
    ),

    -- =========================================================================
    -- Module 16: Structured Troubleshooting & Career Readiness
    -- =========================================================================
    (
      16,
      'm16-structured-troubleshooting-and-career',
      'Structured Troubleshooting & Career Readiness',
      $md$## Plain-English Overview

When a busy office loses internet at 9:00 AM, panic makes beginners reboot random routers or guess wildly at DNS settings. Experienced engineers stay calm because they follow a repeatable **structured troubleshooting checklist**—testing the simplest physical facts first and moving upward layer by layer. That exact calm habit is also what separates standout candidates in **NOC (Network Operations Center)** interviews and real-world help-desk teams.

> **Simple Analogy:** When a car refuses to turn on, a trustworthy mechanic does not immediately rip out the engine. They test the basics in order: does the battery turn the lights on, is there fuel in the tank, and is the spark firing? Network troubleshooting works the exact same way: **cable light first, switch VLAN second, IP and gateway third, DNS and app last.**

## How It Works Step-by-Step

1. **Confirm scope and symptoms calmly.** Ask: Is it one laptop, one floor, or the whole building? Did anything change right before the outage?
2. **Test bottom-up (Layer 1 -> Layer 2 -> Layer 3 -> DNS/App):**
   - **Layer 1 (Physical):** Link lights, snug patch cable, enabled switch port, clean fiber connector.
   - **Layer 2 (Switching):** Correct VLAN assignment, no Port Security `err-disabled` state, healthy STP state.
   - **Layer 3 (IP & Routing):** Valid IP address, subnet mask, default gateway, and matching return route.
   - **Services (DNS / App):** If `ping 8.8.8.8` works but websites fail by name, test DNS lookup immediately.
3. **Prefer safe `show` commands before noisy `debug`.** Running `debug ip packet` on a busy core router can spike CPU to 100% and worsen an outage. Always exhaust read-only `show` commands first.
4. **Document every step in the ticket.** Recording *what you tested, what output you saw, and what fixed it* helps shift handoffs in a NOC and builds your own personal troubleshooting playbook.

| Symptom | Most Likely Layer | First Smart Command |
| --- | --- | --- |
| No link light on wall jack | Layer 1 (Cable / Port) | `show interface status` |
| Link is green; cannot ping gateway | Layer 2 (VLAN / Port Sec) | `show vlan brief` / `show mac address-table` |
| Can ping gateway; cannot ping `8.8.8.8` | Layer 3 (Route / NAT) | `show ip route` / `traceroute 8.8.8.8` |
| Can ping `8.8.8.8`; websites fail by name | Application (DNS) | `nslookup orioncampus.org` |

## Real-World Commands / Configuration Example

Your safe 60-second NOC triage sequence for a reported outage—read-only and zero risk to live users:

```text
# 1. Check interface status & error counters
Core-SW1# show ip interface brief
Core-SW1# show interfaces status err-disabled

# 2. Check VLAN assignment and learned MAC addresses
Core-SW1# show vlan brief
Core-SW1# show mac address-table interface fastEthernet 0/1

# 3. Check routing table & reachability from the right source
Edge-R1# show ip route
Edge-R1# ping 192.168.10.1
Edge-R1# ping 8.8.8.8
Edge-R1# traceroute 8.8.8.8
```

> **Interview Tip:** If an interviewer gives you a vague problem like "The internet is slow," never jump straight to one guess. Walk them through your method aloud: **"First I clarify scope (one user vs. everyone), then check bottom-up—cable/port errors, VLANs, ping default gateway, ping external IP, then DNS—using safe `show` commands before changing anything."** Clear thinking wins the job.$md$,
      '["Always troubleshoot bottom-up: Layer 1 link, Layer 2 VLAN/MAC, Layer 3 IP/gateway/routing, then DNS and apps.","Ping your local default gateway first to quickly split office LAN issues from ISP or internet problems.","Prefer safe read-only show commands over heavy debug commands that can overload busy production routers.","Test DNS separately whenever numeric IP pings succeed but websites fail to open by name.","Clear ticket notes listing symptoms, tests, root cause, and verification steps are prized in NOC teams."]'
    ),

    -- =========================================================================
    -- Module 17: MikroTik RouterOS Fundamentals
    -- =========================================================================
    (
      17,
      'm17-mikrotik-routeros-fundamentals',
      'MikroTik RouterOS Fundamentals: Winbox, Bridges, and Gateways',
      $md$## Plain-English Overview

While Cisco dominates large corporate campuses, **MikroTik RouterOS** powers thousands of local ISPs, hotels, schools, and growing offices across the world because one compact, affordable router handles routing, firewalling, Wi-Fi, PPPoE, and bandwidth shaping cleanly. Learning RouterOS shows you that networking concepts—IPs, bridges, default gateways, and DNS—stay identical even when the command style changes.

> **Simple Analogy:** Think of Cisco IOS as driving a heavy commercial cargo truck built for giant highways, while **MikroTik RouterOS** is a nimble Swiss Army knife built for neighborhood shops and regional ISPs. You can open it with buttons (**Winbox**), a web browser (**WebFig**), or crisp text commands (**CLI**) that follow the exact same folder layout as the visual menus.

## How It Works Step-by-Step

1. **Pick your management tool.** **Winbox** is a tiny desktop app famous for connecting even by **MAC address** when an IP breaks or before setup begins. **WebFig** works inside any browser. The **CLI** is fast, repeatable, and ideal for scripts and audits.
2. **Understand Bridge vs. Switch Chip.** Putting LAN ports (`ether2`–`ether5`) inside a **Bridge** groups them into one Layer 2 LAN switch with rich firewall options. Modern RouterOS enables **hardware offloading**, letting the physical switch chip forward local traffic at full wire speed without taxing the CPU.
3. **Assign IP addresses, default route, and DNS.** Give the WAN port its ISP address, give `bridge-lan` the office gateway IP (for example `192.168.88.1/24`), add a default route `0.0.0.0/0` pointing to the ISP gateway, and configure DNS servers.
4. **Verify status flags immediately.** RouterOS marks active routes with **`AS`** (Active Static) and broken gateways with **`I`** (Inactive) or unreachable—catching typos in two seconds.

| RouterOS Tool | Connection Method | Standout Advantage |
| --- | --- | --- |
| **Winbox** | IP or Layer 2 MAC address | Can rescue a router even without a working IP |
| **WebFig** | Standard HTTPS/HTTP browser | Zero software install needed |
| **CLI Terminal** | SSH, Telnet (lab), or Winbox Terminal | Clean copy-paste setups mirroring menu paths |

## Real-World Commands / Configuration Example

Bring up a fresh MikroTik LAN bridge, assign an ISP gateway and DNS, and verify every piece:

```text
# Inspect physical ports and bridge membership
/interface print
/interface bridge add name=bridge-lan
/interface bridge port add bridge=bridge-lan interface=ether2-lan
/interface bridge port add bridge=bridge-lan interface=ether3-lan

# Configure LAN gateway IP, default route, and DNS
/ip address add address=192.168.88.1/24 interface=bridge-lan
/ip route add dst-address=0.0.0.0/0 gateway=198.51.100.1
/ip dns set servers=1.1.1.1,8.8.8.8 allow-remote-requests=yes

# Verify everything is active and reachable
/ip address print
/ip route print
/ip dns print
```

> **Interview Tip:** Expect two practical MikroTik questions: "How do you log into a MikroTik router whose IP you forgot?" Answer: **Winbox Neighbor Discovery connects by Layer 2 MAC address** on the same subnet. Also explain **hardware offloading**: bridging keeps flexibility while allowing supported switch chips to forward LAN frames at full wire speed.$md$,
      '["Winbox can connect by Layer 2 MAC address, making initial setup and recovery simple even without an IP.","RouterOS CLI paths mirror the exact visual folder menus in Winbox and WebFig.","Bridge groups combine LAN ports while hardware offloading keeps port-to-port forwarding at wire speed.","Verify /ip address print, /ip route print, and /ip dns print immediately after setup to catch inactive routes.","Watch the route flags in RouterOS: AS marks an active static route, while I warns of an unreachable gateway."]'
    ),

    -- =========================================================================
    -- Module 18: ISP-Style Routing, NAT & PPPoE
    -- =========================================================================
    (
      18,
      'm18-isp-routing-nat-and-pppoe',
      'ISP-Style Routing, NAT & PPPoE Subscriber Access',
      $md$## Plain-English Overview

If a neighborhood ISP simply handed out raw DHCP access on an open cable, anyone could plug in a splitter and steal unlimited internet—and the ISP would have zero idea which house is paying for 20 Mbps vs. 50 Mbps. Instead, ISPs use **PPPoE (Point-to-Point Protocol over Ethernet)** to give every customer home its own private authenticated tunnel, paired with **Src-NAT Masquerade** so thousands of private subscriber IPs can reach the public internet smoothly.

> **Simple Analogy:** Think of a neighborhood ISP like a city water utility. You do not let houses drill freely into the main street pipe without a meter. Each home logs in through a locked account valve (**PPPoE username and password**) tied to a measured plan (**rate-limit**). When everyone sends requests out onto the public internet highway, the ISP's edge router stamps a shared public return address on outgoing packets (**Src-NAT Masquerade**).

## How It Works Step-by-Step

1. **Enable Src-NAT Masquerade on the WAN edge.** Just like Cisco PAT overload, **`masquerade`** automatically uses whichever public IP sits on `ether1-wan`—ideal when your upstream modem uses DHCP. (If you have a fixed static public IP on a busy core router, `action=src-nat to-addresses=...` is slightly lighter on CPU.)
2. **Build the four pieces of a MikroTik PPPoE server:**
   - **IP Pool:** Block of private subscriber IPs handed out dynamically (for example `10.50.0.2-10.50.0.254`).
   - **PPP Profile:** Defines the gateway (`local-address`), pool (`remote-address`), DNS, and speed package (`rate-limit`).
   - **PPPoE Server:** Bound to the customer-facing interface or VLAN.
   - **PPP Secrets:** Individual customer username, password, and assigned speed profile.
3. **Trace the PPPoE discovery handshake.** The home router broadcasts **PADI** (Initiation), the ISP answers **PADO** (Offer), the home router sends **PADR** (Request), the ISP confirms **PADS** (Session ID), and then verifies username/password before traffic flows.

| Component | Job in PPPoE ISP Setup | Common Example |
| --- | --- | --- |
| **IP Pool** | Supplies customer tunnel IPs | `10.50.0.2-10.50.0.254` |
| **PPP Profile** | Sets DNS, gateway, and speed tier | `plan-20m` (`rate-limit=20M/20M`) |
| **PPPoE Server** | Listens for home router dials | Bound to `vlan100-customers` |
| **PPP Secret** | Stores customer login credentials | `name=home001 profile=plan-20m` |
| **Src-NAT Masquerade** | Shares public WAN IP for browsing | `out-interface=ether1-wan` |

## Real-World Commands / Configuration Example

Set up a working ISP-style PPPoE server with a 20 Mbps plan and outbound NAT masquerade:

```text
# 1. Share the WAN public IP via Src-NAT masquerade
/ip firewall nat add chain=srcnat out-interface=ether1-wan action=masquerade

# 2. Define IP pool and 20 Mbps speed profile
/ip pool add name=pppoe-pool ranges=10.50.0.2-10.50.0.254
/ppp profile add name=plan-20m local-address=10.50.0.1 remote-address=pppoe-pool \
  dns-server=1.1.1.1,8.8.8.8 rate-limit=20M/20M

# 3. Enable PPPoE server on customer interface and add a subscriber
/interface pppoe-server server add interface=ether2-customers \
  service-name=OrionISP default-profile=plan-20m disabled=no
/ppp secret add name=home001 password=ChangeMe123 service=pppoe profile=plan-20m

# Verify live connected subscribers
/ppp active print
```

> **Interview Tip:** A sharp ISP interview question asks: "When should you use **`action=src-nat`** instead of **`action=masquerade`** in MikroTik?" Answer: use **`masquerade`** when the WAN IP is dynamic (DHCP/PPPoE client) because it automatically flushes stale entries if the IP changes; use **`src-nat`** with a fixed `to-addresses` when your public IP is static, keeping connection tracking cleaner on large ISP routers.$md$,
      '["Src-NAT masquerade lets private subscriber IPs share a dynamic public WAN address automatically.","PPPoE authenticates each customer router over normal Ethernet or fiber using a unique username and password.","A complete MikroTik PPPoE setup links four pieces: IP Pool, PPP Profile, PPPoE Server, and PPP Secrets.","Speed tiers apply automatically per subscriber by setting rate-limit right inside the PPP Profile.","PPPoE discovery runs four fast messages (PADI, PADO, PADR, PADS) before authenticating credentials and starting traffic."]'
    ),

    -- =========================================================================
    -- Module 19: Bandwidth Management & QoS
    -- =========================================================================
    (
      19,
      'm19-bandwidth-management-and-qos',
      'Bandwidth Management & QoS: Simple Queues, PCQ, and Queue Trees',
      $md$## Plain-English Overview

Even a fast 200 Mbps fiber line can feel painfully sluggish if one single computer starts downloading a huge game update at full speed while ten coworkers try to join a video call. **Bandwidth management** and **QoS (Quality of Service)** keep internet access fair and responsive by capping heavy users, dividing spare capacity equally among active devices, and letting urgent tiny packets (like DNS and voice calls) step politely to the front of the line.

> **Simple Analogy:** Imagine ten roommates sharing one kitchen faucet. Without rules, whoever fills a giant bathtub first leaves nobody else with drinking water. A **Simple Queue** limits one faucet to a steady cup per minute. **PCQ** automatically splits whatever water is flowing evenly among whoever is actually standing at the sink right now. **Mangle + Queue Tree** puts fire-extinguisher water and drinking water in the express lane ahead of washing the car.

## How It Works Step-by-Step

1. **Start simple for single caps (Simple Queues).** Best for small offices or capping one guest subnet quickly. Watch the number order carefully in MikroTik: **`max-limit=upload/download`** (upload always comes **first**!).
2. **Share fairly at scale with PCQ (Per Connection Queue).** Instead of typing 100 individual Simple Queues (which drags down CPU), one single PCQ rule splits your total bandwidth evenly across active IPs. If 2 users are online they fly; when 20 join, everyone gets a smooth fair share.
3. **Prioritize urgent traffic with Mangle + Queue Tree.** Use **Firewall Mangle** rules to stick color-coded labels (*connection-marks* and *packet-marks*) onto traffic—separate tags for DNS/VoIP/gaming vs. heavy video downloads. Then attach a **Queue Tree** (`priority=1` highest through `priority=8` lowest) to guarantee crisp calls even at 99% link usage.
4. **Watch FastTrack compatibility.** RouterOS **FastTrack** speeds up firewall forwarding by *bypassing* Simple Queues and Mangle! If your queue stays frozen at `0 bps`, disable FastTrack for queued traffic first.

| Tool | Best Use Case | CPU Impact | Priority Control |
| --- | --- | --- | --- |
| **Simple Queue** | Single device, guest Wi-Fi cap, quick setups | Low (small lists) | Basic |
| **PCQ** | Fair sharing across 20–500 active users | Very low (1 rule!) | Equal share per IP |
| **Mangle + Queue Tree** | Separating VoIP/DNS from bulk downloads | Medium | Full priority tiers (`1`–`8`) |

## Real-World Commands / Configuration Example

Cap a Guest subnet with a Simple Queue, then build a fair-sharing PCQ queue type for staff:

```text
# Cap Guest Wi-Fi to 10 Mbps Upload / 20 Mbps Download (Upload comes FIRST!)
/queue simple add name=Guest-Cap target=192.168.50.0/24 max-limit=10M/20M

# Create PCQ queue types that divide total capacity equally per active IP
/queue type add name=pcq-down kind=pcq pcq-classifier=dst-address pcq-rate=0
/queue type add name=pcq-up kind=pcq pcq-classifier=src-address pcq-rate=0

# Apply fair sharing across an entire 100 Mbps office LAN
/queue simple add name=Office-Fair-Share target=192.168.10.0/24 \
  max-limit=100M/100M queue=pcq-up/pcq-down

# Inspect live queue throughput
/queue simple print stats
```

> **Interview Tip:** Two favorite MikroTik QoS interview traps: (1) **"In `max-limit=10M/20M`, which number is upload?"** Answer: **10M is upload** (upload/download order). (2) **"Why is my Simple Queue showing 0 bytes even though users are downloading?"** Answer: **FastTrack** is active in the firewall filter rules and bypassing the queue engine.$md$,
      '["Simple Queues cap one IP or subnet quickly, and max-limit always lists upload speed first then download.","PCQ splits available bandwidth evenly across whichever users are active right now using just one lightweight rule.","Use pcq-classifier=dst-address for download shaping and src-address for upload shaping.","Combine Firewall Mangle packet marks with Queue Trees to prioritize urgent DNS and voice traffic (priority 1 is highest).","If a MikroTik queue stays at 0 bps, check whether firewall FastTrack is bypassing queue processing."]'
    ),

    -- =========================================================================
    -- Module 20: Wireless & Captive Portal Hotspot
    -- =========================================================================
    (
      20,
      'm20-wireless-and-captive-portal-hotspot',
      'Wireless & Captive Portal Hotspot: Channels, AP Mode & Guest Logins',
      $md$## Plain-English Overview

Good Wi-Fi feels invisible—pages open immediately as you walk down a hallway. Bad Wi-Fi drops calls constantly even when the signal bar shows "full." Most wireless misery comes from one simple mistake: overlapping radio channels. Pairing clean **non-overlapping channels**, strong **WPA2/WPA3 security**, proper **`ap bridge` mode**, and an isolated **Captive Portal Hotspot** lets cafes, hotels, and campus libraries offer welcoming guest Wi-Fi without risking internal staff files.

> **Simple Analogy:** Think of Wi-Fi like friends holding conversations inside one coffee shop. If three groups shout right next to each other on overlapping spots (**Channels 2, 3, and 4**), every sentence blurs together. Picking **Channels 1, 6, and 11** spaces those groups cleanly at opposite corners of the room. A **Captive Portal** works like the cafe counter: you step inside, sign a quick guest voucher card, and only then unlock the internet door.

## How It Works Step-by-Step

1. **Choose non-overlapping channels.** On crowded **2.4 GHz**, use **ONLY channels 1, 6, and 11** (20 MHz width). Any channel in between (like Channel 3 or 8) collides with *both* neighbors and causes retries and lag. On **5 GHz**, enjoy many more non-overlapping channels and higher speeds over shorter indoor distances.
2. **Lock down encryption.** Use **WPA2-AES (CCMP)** or **WPA3** on private SSIDs. Turn off obsolete WEP and TKIP immediately.
3. **Select the right wireless mode.** To let phones and laptops connect to a MikroTik access point, set **`mode=ap-bridge`** (requires RouterOS License Level 4+; `bridge` allows only a single point-to-point client).
4. **Isolate guest logins with Hotspot & Walled Garden.** A **Hotspot** redirects unauthenticated HTTP/HTTPS browsers to a login portal until a user enters a timed voucher or login. **Walled Garden** rules whitelist specific sites (like a payment portal or login assets) that guests may load *before* signing in—and strict firewall rules keep guests blocked from internal staff VLANs!

| Wi-Fi Band | Best Channels | Strength | Trade-Off |
| --- | --- | --- | --- |
| **2.4 GHz** | `1`, `6`, `11` ONLY (20 MHz) | Passes through walls well | Very crowded; slower real-world speed |
| **5 GHz** | Wide choice (`36`, `40`, `44`, `149`+) | Fast, far less interference | Shorter range through concrete walls |

## Real-World Commands / Configuration Example

Configure a clean non-overlapping 2.4 GHz access point and check live Hotspot login sessions:

```text
# Set MikroTik wireless radio to AP Bridge on clean Channel 1 (2412 MHz)
/interface wireless set wlan1 mode=ap-bridge band=2ghz-b/g/n \
  channel-width=20mhz frequency=2412 ssid=OrionCampus-Guest

# Protect a private staff Wi-Fi network with WPA2-AES
/interface wireless security-profiles add name=staff-wpa2 \
  mode=dynamic-keys authentication-types=wpa2-psk \
  unicast-ciphers=aes-ccm group-ciphers=aes-ccm wpa2-pre-shared-key=StrongWiFi!23

# Check connected Hotspot visitors and Walled Garden entries
/ip hotspot active print
/ip hotspot walled-garden print
```

> **Interview Tip:** Always answer **"1, 6, and 11"** immediately if asked which 2.4 GHz Wi-Fi channels avoid overlapping interference—choosing Channel 3 or 4 actually causes *worse* interference because it collides with adjacent channels on both sides. Also emphasize isolating Hotspot guests onto a separate VLAN blocked from internal office subnets.$md$,
      '["On 2.4 GHz Wi-Fi, use strictly channels 1, 6, and 11 (20 MHz width) to avoid overlapping interference.","Use 5 GHz for faster, cleaner indoor performance and secure private Wi-Fi with WPA2-AES or WPA3.","Set MikroTik access points to mode=ap-bridge so multiple phones and laptops can connect simultaneously.","A Captive Portal Hotspot redirects guests to a voucher or login page before unlocking internet access.","Always isolate guest Hotspot subnets with firewall rules so visitors cannot reach internal staff devices."]'
    ),

    -- =========================================================================
    -- Module 21: Advanced ISP Concepts
    -- =========================================================================
    (
      21,
      'm21-advanced-isp-concepts',
      'Advanced ISP Concepts: Multi-WAN Failover, VLANs & RouterOS OSPF',
      $md$## Plain-English Overview

A neighborhood ISP or busy hospital cannot call 400 customers and say, "Sorry, a construction crew sliced our single fiber cable." Staying online requires **redundancy across two ISPs** (**Multi-WAN failover** or **load balancing**), **VLAN segmentation** across fiber trunks so management and customer PPPoE stay isolated, and **OSPF dynamic routing** between tower routers so traffic automatically detours around a dead wireless link or fiber cut.

> **Simple Analogy:** Think of a grocery store ordering morning deliveries. Relying on one single truck leaves empty shelves the moment a flat tire happens. Keeping a backup truck on standby (**Active/Backup Failover**) prevents empty shelves automatically. Sending half the boxes in each truck (**PCC Load Balancing**) doubles daily delivery speed—and putting a live GPS system between every warehouse (**OSPF**) automatically reroutes trucks around closed bridges.

## How It Works Step-by-Step

1. **Configure Multi-WAN Failover with Route Distance.** Add two default routes (`0.0.0.0/0`). Give ISP-1 **`distance=1`** (preferred) and ISP-2 **`distance=2`** (backup), paired with **`check-gateway=ping`** or **Netwatch** probes targeting reliable internet IPs (recursive failover catches upstream ISP outages even when the local modem port stays green!).
2. **Add PCC Load Balancing when you want both lines active.** RouterOS **PCC (Per Connection Classifier)** groups traffic streams consistently so HTTPS banking logins never jump mid-session between two different public IPs while total capacity scales across both lines.
3. **Segment towers and distribution trunks with VLANs.** Separate management IPs, customer PPPoE VLANs, and Hotspot guests on the same fiber uplink so one noisy segment cannot affect the others.
4. **Enable OSPF across MikroTik backbone routers.** Dynamic OSPF exchanges tower and customer subnets automatically inside Area 0, steering traffic onto the surviving fiber or wireless link in seconds whenever a tower hop drops.

| Strategy | Lines Active | Failover Behavior | Typical Use |
| --- | --- | --- | --- |
| **Failover (Distance 1 / 2)** | Primary only; backup idle | Switches automatically on outage | Small offices & critical branches |
| **PCC Load Balancing** | Both ISPs simultaneously | Drops dead line, shifts load | Busy ISPs, campuses, hotels |
| **RouterOS OSPF** | All healthy backbone links | Picks lowest-cost surviving path | Multi-tower ISP distributions |

## Real-World Commands / Configuration Example

Set up active/backup Multi-WAN default routes, Netwatch probes, and inspect OSPF neighbor health in RouterOS:

```text
# Primary ISP (distance 1) and Backup ISP (distance 2) with gateway checks
/ip route add dst-address=0.0.0.0/0 gateway=198.51.100.1 distance=1 check-gateway=ping comment=ISP1-Primary
/ip route add dst-address=0.0.0.0/0 gateway=198.51.100.5 distance=2 check-gateway=ping comment=ISP2-Backup

# Add Netwatch monitoring for fast alerting
/tool netwatch add host=198.51.100.1 interval=10s comment=ISP1-Probe
/tool netwatch add host=198.51.100.5 interval=10s comment=ISP2-Probe

# Verify active routes, probes, and OSPF neighbors
/ip route print
/tool netwatch print
/routing ospf neighbor print
```

> **Interview Tip:** A classic real-world failover trap: "`check-gateway=ping` only pings the *local* modem or ISP gateway—what if the link is up locally, but the ISP lost internet upstream?" Answer: use **recursive routing** (or Netwatch probes) to ping a reliable public target like `1.1.1.1` or `8.8.8.8` through ISP-1 so failover triggers cleanly on upstream blackouts too.$md$,
      '["Lower route distance wins in RouterOS: pair distance=1 and distance=2 with health checks for automatic Multi-WAN failover.","Recursive failover or Netwatch probes catch upstream ISP outages even when your local modem link stays up.","PCC load balancing uses both ISP lines at once without breaking active HTTPS sessions mid-connection.","VLANs keep tower management interfaces isolated from customer PPPoE traffic across shared fiber trunks.","Check /routing ospf neighbor print and verify every backbone neighbor reaches state Full (not stuck in Init or ExStart)."]'
    ),

    -- =========================================================================
    -- Module 22: Hybrid Enterprise + ISP Capstone
    -- =========================================================================
    (
      22,
      'm22-hybrid-enterprise-isp-capstone',
      'Hybrid Enterprise + ISP Capstone: Cisco Core Meets MikroTik Edge',
      $md$## Plain-English Overview

In the real world, very few organizations run just one vendor from wall jack to ISP fiber. Countless offices, hospitals, and regional ISPs pair a **Cisco Layer 3 core switch** (trusted for VLANs, STP, Port Security, and ACLs) with a **MikroTik edge router** (loved for flexible NAT masquerade, Multi-WAN failover, QoS queues, and guest Hotspot portals). Building and troubleshooting this hybrid setup proves you truly understand **open networking standards**—not just memorizing one brand's commands.

> **Simple Analogy:** Think of a hybrid network like pairing a heavy-duty freight locomotive (**Cisco Core Switch**) with an agile city shuttle (**MikroTik Edge Router**). Because both vehicles run on the same standard steel rail gauge (**IPv4, 802.1Q VLANs, and OSPF Area 0**), cargo transfers smoothly between them without anyone noticing two different logos on the doors.

## How It Works Step-by-Step

1. **Assign clear jobs to each box.** Keep the **Cisco Core** responsible for internal VLANs (`10` Staff, `20` Guest, `30` Servers), SVIs, STP, Port Security, and internal ACL isolation. Keep the **MikroTik Edge** responsible for WAN NAT masquerade, Multi-WAN failover, bandwidth queues, and optional PPPoE/Hotspot access.
2. **Connect them with one tight `/30` transit link.** Use a tiny point-to-point subnet (`10.255.0.0/30`: MikroTik `.1`, Cisco `.2`) with zero user devices sitting on that link.
3. **Share routes cleanly using OSPF Area 0.** Make sure **subnet masks, Area ID (`0`), Hello/Dead timers, and MTU** match identically on both vendors—never forget a mismatch stops OSPF from reaching **`Full`**!
4. **Verify end-to-end before calling the build finished.** Test transit ping, OSPF neighbor state, DHCP lease, internal ACL blocking (`Guest -> Staff/Servers` denied while `Guest -> DNS/Internet` allowed!), NAT translation, and controlled ISP-1 unplug failover.

| Layer / Job | Cisco Core Switch | MikroTik Edge Router |
| --- | --- | --- |
| **Internal VLANs & SVIs** | Primary owner (VLAN 10/20/30) | Not needed on LAN trunk |
| **Transit Link (`10.255.0.0/30`)** | `10.255.0.2/30` (OSPF Area 0) | `10.255.0.1/30` (OSPF Area 0) |
| **Security Rules** | ACLs + Port Security + RSTP | WAN firewall + NAT masquerade |
| **ISP Failover & QoS** | Receives default route via OSPF | Primary owner (Multi-WAN + PCQ) |

## Real-World Commands / Configuration Example

Cross-vendor health checks you run side by side during commissioning or an end-to-end outage review:

```text
# On Cisco L3 Core Switch (10.255.0.2)
Core-SW1# ping 10.255.0.1
Core-SW1# show ip ospf neighbor
Core-SW1# show vlan brief
Core-SW1# show access-lists

# On MikroTik Edge Router (10.255.0.1)
/ping 10.255.0.2 count=3
/routing ospf neighbor print
/ip firewall nat print
/ip route print
```

> **Interview Tip:** When asked about connecting two different vendors (like Cisco and MikroTik), highlight **open standards**: "Vendor brands matter far less than matching **open RFC standards**—802.1Q VLAN tags, matching `/30` subnet masks, OSPF Area 0 timers/MTU, and verifying one layer at a time end to end from client PC to public DNS."$md$,
      '["Cisco and MikroTik interoperate smoothly because IPv4, 802.1Q, DNS, and OSPF are open standards.","Give each device a crisp job: Cisco handles internal VLANs, STP, and ACLs; MikroTik handles WAN failover, NAT, and QoS.","Connect the two layers with a clean /30 transit link (such as 10.255.0.0/30) and run OSPF Area 0.","When an outage crosses both vendors, verify transit ping, OSPF Full state, DHCP, ACLs, and NAT translations in order.","Always run a controlled failover test on the primary ISP uplink before handing a production build to operations."]'
    ),

    -- =========================================================================
    -- Module 23: Cloud Networking
    -- =========================================================================
    (
      23,
      'm23-cloud-networking',
      'Cloud Networking: AWS VPC, Azure VNet, Subnets, and Site-to-Site VPN',
      $md$## Plain-English Overview

Cloud networking sounds mysterious until you realize it is the **exact same networking** you already mastered across Modules 1–22—just drawn in software instead of racked with physical cables. Whether you deploy servers inside **Amazon Web Services (AWS)** or **Microsoft Azure**, you still pick CIDR blocks, carve public and private subnets, attach route tables, protect ports with stateful rules, and connect back to your physical office using an encrypted **Site-to-Site VPN**.

> **Simple Analogy:** Renting space inside a cloud platform is like leasing a bare, empty floor inside a giant high-security skyscraper. You never pull copper wires through the ceiling yourself—yet you still sketch rooms (**Subnets**), hang hallway signposts (**Route Tables**), install badge locks at each door (**Security Groups / NSGs**), give the lobby a street mailbox (**Internet Gateway**), and run a private locked elevator straight down to your headquarters (**Site-to-Site VPN**).

## How It Works Step-by-Step

1. **Choose a non-overlapping `/16` VPC or VNet CIDR.** If your office LAN already uses `192.168.0.0/16` or `10.10.0.0/16`, pick a fresh block like **`10.50.0.0/16`** for the cloud so future Site-to-Site VPN routing never collides.
2. **Split your `/16` into `/24` Public and Private Subnets.** Put web servers and load balancers inside **public subnets** (`10.50.1.0/24`, `10.50.2.0/24`). Hide databases and internal APIs inside **private subnets** (`10.50.10.0/24`, `10.50.11.0/24`) with zero public IP addresses.
3. **Wire Route Tables cleanly.**
   - **Public subnet route table:** sends `0.0.0.0/0` to an **Internet Gateway (IGW)** so visitors can reach HTTPS.
   - **Private subnet route table:** sends `0.0.0.0/0` to a **NAT Gateway** (sitting inside a public subnet!) so databases can download patches *outbound* without accepting inbound connections from the internet.
4. **Lock down access & link your office.** Restrict Security Groups / NSGs to least-privilege ports (for example TCP `443` only, never `0.0.0.0/0` on SSH/RDP), and connect your campus edge router via an encrypted **Site-to-Site IPsec VPN**.

| Campus Networking Concept | AWS Cloud Name | Azure Cloud Name |
| --- | --- | --- |
| **Private Office Network** | VPC (`10.50.0.0/16`) | VNet (`10.50.0.0/16`) |
| **VLAN / Subnet Block** | Public or Private Subnet | Subnet |
| **Router Table** | VPC Route Table | Route Table (UDR) |
| **Edge Internet Doorway** | Internet Gateway (IGW) | Default Internet / Gateway |
| **Outbound PAT for Private Servers** | NAT Gateway | Azure NAT Gateway |
| **Stateful Firewall Rules** | Security Group (plus NACL) | NSG (Network Security Group) |
| **Encrypted Office Link** | Site-to-Site VPN (IPsec) | VPN Gateway (Site-to-Site) |

## Real-World Commands / Configuration Example

A tidy AWS VPC / Azure VNet CIDR and route table blueprint ready for production or a cloud architecture interview:

```text
Cloud VPC / VNet CIDR:  10.50.0.0/16  (Does not overlap Office 192.168.0.0/16)

Public Subnet A:   10.50.1.0/24  -> Route 0.0.0.0/0 -> Internet Gateway (IGW)
  Hosts: Web Load Balancer, NAT Gateway

Private Subnet A:  10.50.10.0/24 -> Route 0.0.0.0/0 -> NAT Gateway (outbound only)
  Hosts: Application API Servers, PostgreSQL Database

Office VPN Route:  192.168.0.0/16 -> Virtual Private Gateway (Site-to-Site IPsec)

Security Group / NSG Rules:
  Web Tier:  ALLOW inbound TCP 443 from 0.0.0.0/0
  DB Tier:   ALLOW inbound TCP 5432 from App Security Group ONLY
```

> **Interview Tip:** A top cloud interview question asks: "What makes a cloud subnet **public** instead of **private**?" Answer clearly: it is **NOT** just whether an instance has a public IP—a subnet is public specifically when its **Route Table sends `0.0.0.0/0` directly to an Internet Gateway (IGW)**. Also remember to check for **overlapping CIDR ranges** before building any Site-to-Site VPN!$md$,
      '["Every cloud networking piece maps straight to campus networking: VPC/VNet is your private LAN in software.","A subnet is public only when its route table points 0.0.0.0/0 to an Internet Gateway (IGW).","Private subnets stay off the public internet while using a NAT Gateway (placed in a public subnet) for outbound updates.","Security Groups (AWS) and NSGs (Azure) enforce stateful least-privilege firewall rules on workloads.","Always pick non-overlapping CIDR blocks between your office LAN and cloud VPC/VNet before setting up a Site-to-Site VPN."]'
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
-- 2. Seed Dedicated Hands-On Labs for EVERY Module M13 - M23 (Completing 23/23)
--    Zero plaintext flags stored inside config JSONB; flags exist ONLY as
--    SHA-256 digests in public.labs.flag_sha256.
-- ---------------------------------------------------------------------------

insert into public.labs (module_id, slug, title, lab_type, instructions_markdown, config, flag_sha256)
select m.id, v.slug, v.title, v.lab_type, v.instructions_markdown, v.config::jsonb, v.flag_sha256
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- M13: Firewall, IDS, IPS & SIEM Investigation (CTF)
    (
      13,
      'lab-m13-firewall-ids-ips',
      'Challenge: Spot the Bypassed Firewall Rule',
      'ctf',
      'Review the morning security stack snapshot below combining Firewall, IDS, IPS, and SIEM logs. One permissive rule accidentally bypassed protections and exposed SMB port 445. Confirm the failing control and host IP, then submit the incident flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "hint": "Focus on the CRITICAL rule exposing port 445 rather than passive IDS alerts.",
        "table_title": "Security Stack Alert Snapshot (09:05 UTC)",
        "alerts": [
          { "host": "10.0.10.22", "service": "Firewall", "status": "CRITICAL", "metric": "Rule 15 permit any -> :445 (412 hits)", "tone": "amber", "note": "Overly broad SMB allow rule exposed LAN host" },
          { "host": "10.0.10.11", "service": "IDS", "status": "WARNING", "metric": "SMB scan signature #201948", "tone": "neutral", "note": "Passive copy alerted only; did not block" },
          { "host": "10.0.10.14", "service": "IPS", "status": "HEALTHY", "metric": "Blocked 42 SQLi attempts", "tone": "verified", "note": "Inline web protection active" },
          { "host": "10.0.10.20", "service": "SIEM", "status": "HEALTHY", "metric": "1,240 EPS correlated", "tone": "verified", "note": "Timeline healthy and syncing" }
        ],
        "diagnosis": {
          "title": "Confirm Bypassed Security Control",
          "subtitle": "Select the control causing the exposure and the affected host IP.",
          "service_options": ["Firewall", "IDS", "IPS", "SIEM"],
          "host_options": ["10.0.10.11", "10.0.10.14", "10.0.10.20", "10.0.10.22"],
          "expected_service": "Firewall",
          "expected_host": "10.0.10.22",
          "success_message": "Root cause confirmed: Firewall Rule 15 exposed 10.0.10.22 on port 445. Assemble the flag in uppercase with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Not the root cause. Look for the CRITICAL control with an overly broad permit rule on port 445."
        },
        "hints": [
          "The IDS only watched a mirrored copy of the traffic and raised a passive warning.",
          "IPS and SIEM are both healthy; the problem sits inside Rule 15 on the Firewall.",
          "Combine the uppercase control name and its IP address with underscores inside ORION{...}."
        ]
      }',
      encode(digest(convert_to('ORION{FIREWALL_10_0_10_22}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M14: SSH & AAA Hardening Audit (CLI Terminal)
    (
      14,
      'lab-m14-ssh-aaa-hardening',
      'Audit Remote Access: Spot Telnet & AAA Fallback',
      'cli_terminal',
      'Run a read-only security audit on Edge-R1 using show running-config, show ip ssh, and show aaa sessions. Identify which unencrypted legacy protocol and TCP port remain enabled on the VTY lines, then submit the hardening flag.',
      '{
        "device": "cisco_ios",
        "console_name": "Edge-R1 Security Audit Console",
        "prompt_prefix": "Edge-R1>",
        "privileged_prefix": "Edge-R1#",
        "suggested_commands": [
          "help",
          "enable",
          "show running-config",
          "show ip ssh",
          "show aaa sessions",
          "clear"
        ],
        "objectives": [
          { "id": "cfg", "command_match": "show running-config", "label": "Run show running-config to audit VTY remote access settings" },
          { "id": "ssh", "command_match": "show ip ssh", "label": "Run show ip ssh to verify SSH version status" },
          { "id": "aaa", "command_match": "show aaa sessions", "label": "Run show aaa sessions to inspect TACACS+ fallback activity" }
        ],
        "command_responses": {
          "show running-config": "hostname Edge-R1\n!\nenable secret 9 $9$hashedvalue\nservice password-encryption\n!\nline vty 0 4\n login authentication default\n transport input telnet ssh\n!\n[Audit Finding] Unencrypted TELNET (TCP port 23) is still allowed alongside SSH!",
          "show ip ssh": "SSH Enabled - version 2.0\nAuthentication timeout: 60 secs; Authentication retries: 3\nMinimum expected Diffie Hellman key size : 2048 bits",
          "show aaa sessions": "Total sessions since last reload: 4\nCurrent active sessions: 1\n  User: emergency-admin | Method: local fallback (TACACS+ 10.0.99.5 unreachable)\n  Reminder: Disable Telnet so passwords are never sent in plain text."
        },
        "flag_instruction": "Audit complete. Assemble the flag in uppercase using the unsafe protocol and its TCP port: ORION{DISABLE_<PROTOCOL>_PORT_<PORT>}."
      }',
      encode(digest(convert_to('ORION{DISABLE_TELNET_PORT_23}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M15: SDN & Python Netmiko Automation (Quiz)
    (
      15,
      'lab-m15-sdn-python-netmiko',
      'SDN, Control Planes & Python Netmiko Quiz',
      'quiz',
      'Check your understanding of control vs. data plane separation, SDN controllers, safe Python Netmiko scripts, and credential hygiene across five practical questions.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "m15q1",
            "topic": "Control vs Data Plane",
            "question": "Inside a switch or router, which plane acts as the fast conveyor belt that actually forwards passing packets out physical ports?",
            "options": ["Control Plane", "Data Plane", "Management Banner"],
            "correctIndex": 1,
            "explanation": "The Data Plane forwards packets at high speed using tables built by the Control Plane (which runs OSPF, STP, and routing decisions)."
          },
          {
            "id": "m15q2",
            "topic": "SDN Architecture",
            "question": "What major change does Software-Defined Networking (SDN) introduce compared with traditional standalone switches?",
            "options": [
              "It moves control-plane decisions into a central software controller",
              "It removes all IP addresses from devices",
              "It replaces Ethernet cables with Telnet"
            ],
            "correctIndex": 0,
            "explanation": "An SDN controller gives engineers one central place to declare policy and program multiple switches consistently via APIs."
          },
          {
            "id": "m15q3",
            "topic": "Netmiko Security",
            "question": "Where should a Python Netmiko script load SSH usernames and passwords from in production?",
            "options": [
              "Environment variables or a secure secrets vault",
              "Plain text pasted into a public GitHub README",
              "Hardcoded directly in the top comment line"
            ],
            "correctIndex": 0,
            "explanation": "Never commit real credentials into script files. Reading them from environment variables or a vault keeps secrets safe."
          },
          {
            "id": "m15q4",
            "topic": "Safe Rollout",
            "question": "Before running a new Python configuration script against 60 branch switches, what is the smartest first step?",
            "options": [
              "Test it in read-only mode or on one isolated lab switch and verify outputs",
              "Push to all 60 switches during peak business hours immediately",
              "Disable SSH encryption to run faster"
            ],
            "correctIndex": 0,
            "explanation": "Automation magnifies mistakes just as quickly as successes. Always test carefully on one lab device first."
          },
          {
            "id": "m15q5",
            "topic": "Netmiko Basics",
            "question": "Which Netmiko method runs a read-only diagnostic command such as show ip interface brief over SSH?",
            "options": ["conn.send_command(...)", "conn.reboot_all(...)", "conn.wipe_vlan(...)"],
            "correctIndex": 0,
            "explanation": "send_command() sends operational show commands safely and returns the text output for parsing or logging."
          }
        ]
      }',
      null
    ),

    -- M16: Structured Troubleshooting & NOC Readiness (Matches existing slug lab-m16-troubleshooting-quiz)
    (
      16,
      'lab-m16-troubleshooting-quiz',
      'Structured Troubleshooting & NOC Readiness Quiz',
      'quiz',
      'Answer six realistic plain-English NOC scenarios covering link lights, VLAN mismatches, DNS vs. routing checks, gateway pings, safe show commands, and DHCP relay.',
      '{
        "passing_score": 80,
        "questions_count": 6,
        "questions": [
          {
            "id": "m16q1",
            "topic": "Layer 1 Check",
            "question": "A staff laptop shows no link light where its Ethernet cable plugs into the wall switch. What should you check first?",
            "options": [
              "Replace the office core router",
              "Check the physical cable, wall jack, and switch port status",
              "Reinstall DNS on the server"
            ],
            "correctIndex": 1,
            "explanation": "Troubleshoot bottom-up. No link light points straight to Layer 1: a loose patch cable, faulty jack, or disabled switch port."
          },
          {
            "id": "m16q2",
            "topic": "VLAN Isolation",
            "question": "One desk PC moved to a new switch port and can no longer reach its department printer or gateway, though the link light is green. What is a common cause?",
            "options": [
              "The port is assigned to the wrong VLAN",
              "The fiber cable is too colorful",
              "The server clock is off by one second"
            ],
            "correctIndex": 0,
            "explanation": "If the new wall port sits in VLAN 1 instead of the staff VLAN, the PC stays isolated from its expected subnet and gateway."
          },
          {
            "id": "m16q3",
            "topic": "DNS vs Routing",
            "question": "You can ping 8.8.8.8 successfully, yet opening websites by name fails in every browser. Which service is most likely broken?",
            "options": ["STP", "DNS", "Port Security"],
            "correctIndex": 1,
            "explanation": "Pinging an external IP proves routing and internet access work. Failing only on names points directly to DNS lookup settings."
          },
          {
            "id": "m16q4",
            "topic": "Gateway Check",
            "question": "What is the smartest first IP address to ping when separating a local office issue from an ISP outage?",
            "options": [
              "Your local default gateway",
              "A random website overseas",
              "Your printer hardware MAC address"
            ],
            "correctIndex": 0,
            "explanation": "Pinging your default gateway tells you right away whether the device can leave your local LAN cleanly."
          },
          {
            "id": "m16q5",
            "topic": "Safe Show Commands",
            "question": "On a busy production router during peak traffic, which command safely summarizes interface IPs and up/down status without risking high CPU load?",
            "options": ["debug ip packet", "show ip interface brief", "reload"],
            "correctIndex": 1,
            "explanation": "show ip interface brief is fast, read-only, and safe on busy routers. Noisy debug commands can spike CPU to 100%."
          },
          {
            "id": "m16q6",
            "topic": "DHCP Relay",
            "question": "A central DHCP server lives in VLAN 100, while new laptops in VLAN 10 fail to receive IP addresses. Which feature forwards those broadcasts?",
            "options": [
              "DHCP Relay (ip helper-address)",
              "Telnet remote login",
              "Static NAT overload"
            ],
            "correctIndex": 0,
            "explanation": "Routers block broadcasts between VLANs. ip helper-address converts the broadcast discovery into a unicast packet sent directly to the DHCP server."
          }
        ]
      }',
      null
    ),

    -- M17: MikroTik RouterOS Basics (CLI Terminal)
    (
      17,
      'lab-m17-mikrotik-routeros-basics',
      'Diagnose a Broken MikroTik Default Gateway',
      'cli_terminal',
      'Office users connected to a new MikroTik router cannot reach external websites. Run /interface print, /ip address print, /ip route print, and /ip dns print to spot the typo in the default gateway route and identify the real ISP gateway IP.',
      '{
        "device": "mikrotik_ros",
        "console_name": "Edge-MT1 RouterOS Terminal",
        "prompt_prefix": "[admin@Edge-MT1] >",
        "privileged_prefix": "[admin@Edge-MT1] >",
        "suggested_commands": [
          "help",
          "/interface print",
          "/ip address print",
          "/ip route print",
          "/ip dns print",
          "clear"
        ],
        "objectives": [
          { "id": "iface", "command_match": "/interface print", "label": "Run /interface print to confirm WAN and bridge ports are running" },
          { "id": "addr", "command_match": "/ip address print", "label": "Run /ip address print to check the /30 WAN subnet" },
          { "id": "route", "command_match": "/ip route print", "label": "Run /ip route print to spot the inactive default gateway typo" },
          { "id": "dns", "command_match": "/ip dns print", "label": "Run /ip dns print to confirm upstream DNS resolvers" }
        ],
        "command_responses": {
          "/interface print": "Flags: R - RUNNING; S - SLAVE\n#   NAME          TYPE      MTU   RUNNING\n0 R ether1-wan    ether     1500  yes (Connected to ISP 198.51.100.0/30)\n1 RS ether2-lan   ether     1500  yes\n2 RS ether3-lan   ether     1500  yes\n3 R bridge-lan    bridge    1500  yes",
          "/ip address print": "Flags: X - DISABLED\n#   ADDRESS            NETWORK         INTERFACE\n0   198.51.100.2/30    198.51.100.0    ether1-wan\n1   192.168.88.1/24    192.168.88.0    bridge-lan\n\n[Note] On a /30 (198.51.100.0/30), usable IPs are .1 (ISP) and .2 (this router).",
          "/ip route print": "Flags: A - ACTIVE; I - INACTIVE, s - STATIC\n#    DST-ADDRESS        GATEWAY            DISTANCE\n0 Is 0.0.0.0/0          198.51.100.99      1   (UNREACHABLE - typo!)\n1 As 198.51.100.0/30    ether1-wan         0\n2 As 192.168.88.0/24    bridge-lan         0",
          "/ip dns print": "servers: 1.1.1.1,8.8.8.8\nallow-remote-requests: yes\ncache-size: 2048KiB"
        },
        "flag_instruction": "Root cause confirmed: gateway typo (.99 instead of ISP .1). Form the flag using the valid ISP gateway IP with underscores: ORION{MTGW_<ISP_GW_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{MTGW_198_51_100_1}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M18: ISP PPPoE & Src-NAT Masquerade (Packet Flow Simulator)
    (
      18,
      'lab-m18-isp-pppoe-nat',
      'ISP PPPoE Handshake & Src-NAT Masquerade',
      'packet_flow',
      'Step through a customer router dialing into a MikroTik ISP PPPoE server (PADI to PADS + authentication), then trace outbound Src-NAT masquerade sharing a dynamic public WAN IP.',
      '{
        "animation_type": "pppoe_nat",
        "scenarios": [
          {
            "id": "pppoe_discovery",
            "title": "PPPoE Discovery & Auth",
            "subtitle": "From powering on a customer home router to receiving a 20 Mbps plan.",
            "stages": [
              {
                "step": 1,
                "layerTitle": "PADI — Discovery Initiation",
                "location": "Customer Home Router -> ISP LAN",
                "summary": "The home router broadcasts PADI across the fiber/Ethernet segment asking: Which ISP PPPoE concentrators are available?",
                "headers": [
                  { "label": "PPPoE Stage", "detail": "PADI (Broadcast FF:FF:FF:FF:FF:FF)", "emphasis": "cobalt" },
                  { "label": "Service Name", "detail": "OrionISP", "emphasis": "neutral" }
                ]
              },
              {
                "step": 2,
                "layerTitle": "PADO — Discovery Offer",
                "location": "MikroTik PPPoE Server -> Customer",
                "summary": "The ISP router replies directly saying it can accept PPPoE sessions on vlan100-customers.",
                "headers": [
                  { "label": "PPPoE Stage", "detail": "PADO (Unicast Offer)", "emphasis": "cobalt" },
                  { "label": "AC Name", "detail": "ISP-BRAS-01", "emphasis": "slate" }
                ]
              },
              {
                "step": 3,
                "layerTitle": "PADR — Session Request",
                "location": "Customer Home Router -> ISP",
                "summary": "The home router accepts the offer from ISP-BRAS-01 and asks for a dedicated session ID.",
                "headers": [
                  { "label": "PPPoE Stage", "detail": "PADR (Request Session)", "emphasis": "cobalt" },
                  { "label": "Target", "detail": "ISP-BRAS-01", "emphasis": "neutral" }
                ]
              },
              {
                "step": 4,
                "layerTitle": "PADS — Session Confirmed",
                "location": "MikroTik PPPoE Server -> Customer",
                "summary": "The server assigns a unique Session ID so both sides share a private point-to-point tunnel.",
                "headers": [
                  { "label": "PPPoE Stage", "detail": "PADS (Session ID assigned)", "emphasis": "cobalt" },
                  { "label": "State", "detail": "Ready for credential check", "emphasis": "slate" }
                ]
              },
              {
                "step": 5,
                "layerTitle": "PPP Secret Check & Profile Applied",
                "location": "MikroTik Profile (plan-20m)",
                "summary": "RouterOS checks PPP Secrets (home001), hands out 10.50.0.14 from pppoe-pool, sets DNS, and applies rate-limit=20M/20M automatically.",
                "headers": [
                  { "label": "Assigned Tunnel IP", "detail": "10.50.0.14 (GW 10.50.0.1)", "emphasis": "cobalt" },
                  { "label": "Speed Limit", "detail": "20 Mbps Up / 20 Mbps Down", "emphasis": "slate" }
                ]
              }
            ]
          },
          {
            "id": "srcnat_masquerade",
            "title": "Src-NAT Masquerade Flow",
            "subtitle": "How a private PPPoE subscriber IP browses a public website.",
            "stages": [
              {
                "step": 1,
                "layerTitle": "Subscriber Sends Request",
                "location": "PPPoE Tunnel (10.50.0.14)",
                "summary": "Customer PC browses to an external HTTPS site. Source IP is private 10.50.0.14, which public routers drop.",
                "headers": [
                  { "label": "Private Source", "detail": "10.50.0.14:52110", "emphasis": "cobalt" },
                  { "label": "Public Dest", "detail": "203.0.113.50:443", "emphasis": "slate" }
                ]
              },
              {
                "step": 2,
                "layerTitle": "Masquerade Rule Matches WAN",
                "location": "MikroTik srcnat Chain",
                "summary": "Rule out-interface=ether1-wan action=masquerade swaps 10.50.0.14 for the active public WAN IP (198.51.100.2) and tracks port 52110.",
                "headers": [
                  { "label": "Translated Source", "detail": "198.51.100.2:41205", "emphasis": "cobalt" },
                  { "label": "Connection Track", "detail": "Saved in NAT table", "emphasis": "neutral" }
                ]
              },
              {
                "step": 3,
                "layerTitle": "Reply Unmasked to Subscriber",
                "location": "MikroTik Inbound Return",
                "summary": "When the web server replies to 198.51.100.2:41205, RouterOS restores destination 10.50.0.14:52110 and sends it down home001 PPPoE tunnel.",
                "headers": [
                  { "label": "Restored Dest", "detail": "10.50.0.14:52110", "emphasis": "cobalt" },
                  { "label": "Subscriber Link", "detail": "Delivered cleanly over PPPoE", "emphasis": "slate" }
                ]
              }
            ]
          }
        ],
        "concept_questions": [
          {
            "id": "m18q1",
            "question": "Which four RouterOS pieces combine to run a complete ISP PPPoE server?",
            "options": [
              "IP Pool, PPP Profile, PPPoE Server binding, and PPP Secrets",
              "STP, ARP, CDP, and Telnet",
              "Only a Wi-Fi password"
            ],
            "correctIndex": 0,
            "explanation": "Pools supply IPs, Profiles attach DNS and rate-limits, the Server binds to the interface, and Secrets verify customer accounts."
          },
          {
            "id": "m18q2",
            "question": "When is action=masquerade preferred over static action=src-nat in MikroTik?",
            "options": [
              "When the public WAN IP may change dynamically (DHCP or PPPoE client)",
              "Only when no internet connection exists",
              "Only on internal LAN switch ports"
            ],
            "correctIndex": 0,
            "explanation": "Masquerade automatically picks up dynamic WAN IP changes and cleans up old tracking entries."
          },
          {
            "id": "m18q3",
            "question": "What is the correct order of the PPPoE discovery handshake?",
            "options": [
              "PADI -> PADO -> PADR -> PADS",
              "PADS -> PADR -> PADO -> PADI",
              "ACK -> DISCOVER -> OFFER -> REQUEST"
            ],
            "correctIndex": 0,
            "explanation": "Initiation (PADI), Offer (PADO), Request (PADR), Session confirmation (PADS)."
          }
        ]
      }',
      null
    ),

    -- M19: Bandwidth Management & QoS Queues (Quiz)
    (
      19,
      'lab-m19-bandwidth-qos-queues',
      'ISP Bandwidth Management & QoS Quiz',
      'quiz',
      'Solve five practical MikroTik QoS scenarios covering Simple Queue upload/download order, PCQ fair sharing, Mangle packet marks, Queue Trees, and FastTrack.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "m19q1",
            "topic": "Simple Queue Order",
            "question": "In /queue simple add name=Guest target=192.168.50.0/24 max-limit=10M/20M, what does 10M control?",
            "options": [
              "Upload speed (upload comes first, download second)",
              "Download speed (download comes first)",
              "Number of Wi-Fi devices allowed"
            ],
            "correctIndex": 0,
            "explanation": "RouterOS Simple Queues always specify target max-limit as upload/download."
          },
          {
            "id": "m19q2",
            "topic": "PCQ Fair Sharing",
            "question": "An office has 60 staff sharing 100 Mbps. Why is ONE PCQ queue smarter than 60 separate Simple Queues?",
            "options": [
              "It uses very little CPU and splits bandwidth equally among whoever is active right now",
              "It disables NAT masquerade",
              "It forces every user offline after 10 minutes"
            ],
            "correctIndex": 0,
            "explanation": "PCQ dynamically divides available capacity fairly across active IP streams with one lightweight rule."
          },
          {
            "id": "m19q3",
            "topic": "FastTrack Trap",
            "question": "You added a Simple Queue to limit a guest subnet, yet stats stay stuck at 0 bps while users download freely. What common firewall rule bypasses queues?",
            "options": ["FastTrack", "ARP Reply", "NTP Sync"],
            "correctIndex": 0,
            "explanation": "FastTrack accelerates packets by skipping Simple Queues and Mangle processing. Disable FastTrack for traffic that must be shaped."
          },
          {
            "id": "m19q4",
            "topic": "Mangle + Queue Tree",
            "question": "How do engineers keep voice calls and DNS snappy even when bulk downloads saturate an ISP uplink?",
            "options": [
              "Mark urgent packets with Mangle and assign higher priority (lower priority number) in a Queue Tree",
              "Block TCP port 443 permanently",
              "Change every computer to a static IP"
            ],
            "correctIndex": 0,
            "explanation": "In MikroTik Queue Trees, priority=1 serves traffic before priority=8, protecting latency-sensitive DNS and voice packets."
          },
          {
            "id": "m19q5",
            "topic": "PCQ Classifiers",
            "question": "Which PCQ classifier divides DOWNLOAD bandwidth fairly per customer IP?",
            "options": ["dst-address", "mac-vlan-id", "port-channel"],
            "correctIndex": 0,
            "explanation": "For download traffic arriving toward users, each user owns a unique destination IP (dst-address); upload uses src-address."
          }
        ]
      }',
      null
    ),

    -- M20: Wireless Channel Overlap & Captive Portal Hotspot (CTF)
    (
      20,
      'lab-m20-wireless-captive-hotspot',
      'Challenge: Fix Overlapping Cafe Wi-Fi & Hotspot',
      'ctf',
      'Inspect the wireless AP and Captive Portal diagnostics table below. One access point is suffering heavy interference and 38% retry rates from an invalid 2.4 GHz channel choice. Identify the failing diagnostic category and AP IP, then submit the incident flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "hint": "Look for the 2.4 GHz AP operating outside channels 1, 6, and 11.",
        "table_title": "Wireless & Hotspot Health Snapshot",
        "alerts": [
          { "host": "10.0.50.11", "service": "Channel", "status": "CRITICAL", "metric": "2.4 GHz Ch 3 | 38% retry rate", "tone": "amber", "note": "Overlaps both Ch 1 and Ch 6 neighbors" },
          { "host": "10.0.50.12", "service": "Security", "status": "HEALTHY", "metric": "WPA2-AES | Ch 1", "tone": "verified", "note": "Clean channel and encryption" },
          { "host": "10.0.50.1", "service": "Hotspot", "status": "HEALTHY", "metric": "Walled Garden login 12ms", "tone": "verified", "note": "Guest portal responding smoothly" },
          { "host": "10.0.50.2", "service": "DHCP", "status": "WARNING", "metric": "Guest pool 81% used", "tone": "neutral", "note": "Normal lunch-hour spike" }
        ],
        "diagnosis": {
          "title": "Confirm Wireless Root Cause",
          "subtitle": "Select the failing parameter and the IP of the affected access point.",
          "service_options": ["Channel", "Security", "Hotspot", "DHCP"],
          "host_options": ["10.0.50.1", "10.0.50.2", "10.0.50.11", "10.0.50.12"],
          "expected_service": "Channel",
          "expected_host": "10.0.50.11",
          "success_message": "Root cause confirmed: AP 10.0.50.11 uses overlapping Channel 3 instead of 1, 6, or 11. Assemble the flag in uppercase with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Not the primary issue. Spot the CRITICAL row with a 38% retry rate on 2.4 GHz."
        },
        "hints": [
          "The guest DHCP pool warning at 81% is normal peak usage, not the retry storm.",
          "On 2.4 GHz Wi-Fi, only channels 1, 6, and 11 avoid overlapping collisions.",
          "Combine the failing parameter name and AP IP with underscores inside ORION{...}."
        ]
      }',
      encode(digest(convert_to('ORION{CHANNEL_10_0_50_11}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M21: Multi-WAN Failover & RouterOS OSPF Inspection (CLI Terminal)
    (
      21,
      'lab-m21-multiwan-ospf-isp',
      'Inspect Multi-WAN Failover & OSPF Neighbors',
      'cli_terminal',
      'An ISP distribution router experienced a primary fiber flap earlier and one remote tower is still missing routes. Run /ip route print, /tool netwatch print, and /routing ospf neighbor print to find the neighbor IP stuck in Init state.',
      '{
        "device": "mikrotik_ros",
        "console_name": "ISP-Core-MT2 Terminal",
        "prompt_prefix": "[admin@ISP-Core-MT2] >",
        "privileged_prefix": "[admin@ISP-Core-MT2] >",
        "suggested_commands": [
          "help",
          "/ip route print",
          "/tool netwatch print",
          "/routing ospf neighbor print",
          "clear"
        ],
        "objectives": [
          { "id": "route", "command_match": "/ip route print", "label": "Run /ip route print to confirm ISP-2 backup route took over" },
          { "id": "netwatch", "command_match": "/tool netwatch print", "label": "Run /tool netwatch print to verify which ISP probe is up" },
          { "id": "ospf", "command_match": "/routing ospf neighbor print", "label": "Run /routing ospf neighbor print to spot the tower stuck in Init" }
        ],
        "command_responses": {
          "/ip route print": "Flags: A - ACTIVE; I - INACTIVE, s - STATIC\n#    DST-ADDRESS        GATEWAY            DISTANCE  COMMENT\n0 Is 0.0.0.0/0          198.51.100.1       1         ISP1-Primary (DOWN)\n1 As 0.0.0.0/0          198.51.100.5       2         ISP2-Backup (ACTIVE)\n2 As 10.255.0.4/30      ether2-tower-b     0\n3 As 10.255.0.8/30      ether3-tower-c     0",
          "/tool netwatch print": "#   HOST            TIMEOUT   INTERVAL   STATUS   COMMENT\n0   198.51.100.1    1s        10s        down     ISP1-Probe\n1   198.51.100.5    1s        10s        up       ISP2-Probe",
          "/routing ospf neighbor print": "0 instance=default router-id=10.255.0.6 address=10.255.0.6 interface=ether2-tower-b state=Full\n1 instance=default router-id=10.255.0.10 address=10.255.0.10 interface=ether3-tower-c state=Init\n\n[Finding] Tower-C (10.255.0.10) is stuck in Init state and cannot exchange OSPF routes."
        },
        "flag_instruction": "Root cause isolated: Tower-C neighbor stuck in Init state. Assemble the flag using that neighbor IP with underscores: ORION{OSPF_<NEIGHBOR_IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{OSPF_10_255_0_10}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M22: Hybrid Cisco Core + MikroTik Edge Capstone (CTF)
    (
      22,
      'lab-m22-hybrid-cisco-mikrotik-capstone',
      'Capstone: Trace a Hybrid Cisco + MikroTik Outage',
      'ctf',
      'Combine the Cisco Core Switch and MikroTik Edge Router diagnostics below. Guest users in VLAN 20 cannot browse websites, while Staff VLAN 10 and ISP NAT work normally. Pinpoint the failing segment and gateway IP, then submit the capstone flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "hint": "Transit OSPF and Core VLANs are healthy—focus on the CRITICAL ACL blocking VLAN 20 DNS.",
        "table_title": "Hybrid Enterprise + ISP Diagnostics Snapshot",
        "alerts": [
          { "host": "10.255.0.1", "service": "Transit", "status": "HEALTHY", "metric": "OSPF Full | NAT masquerade OK", "tone": "verified", "note": "MikroTik Edge uplink verified" },
          { "host": "10.255.0.2", "service": "CoreSVI", "status": "HEALTHY", "metric": "VLAN 10/20/30 interfaces up/up", "tone": "verified", "note": "Cisco L3 Core healthy" },
          { "host": "10.20.0.1", "service": "VLAN20", "status": "CRITICAL", "metric": "ACL 110 deny udp -> :53 (hit 920)", "tone": "amber", "note": "Blocks Guest VLAN 20 DNS lookups" },
          { "host": "198.51.100.1", "service": "Failover", "status": "WARNING", "metric": "ISP-2 carrying 18% peak load", "tone": "neutral", "note": "Backup link healthy after flap" }
        ],
        "diagnosis": {
          "title": "Confirm Hybrid Outage Root Cause",
          "subtitle": "Pick the affected service/segment and its gateway IP address.",
          "service_options": ["Transit", "CoreSVI", "VLAN20", "Failover"],
          "host_options": ["10.255.0.1", "10.255.0.2", "10.20.0.1", "198.51.100.1"],
          "expected_service": "VLAN20",
          "expected_host": "10.20.0.1",
          "success_message": "Capstone solved! Cisco ACL 110 blocked DNS lookups for Guest VLAN20 (10.20.0.1). Assemble the flag in uppercase with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Recheck the snapshot: OSPF transit and MikroTik NAT are healthy. Look for the CRITICAL ACL drop."
        },
        "hints": [
          "The /30 transit link between MikroTik (10.255.0.1) and Cisco (10.255.0.2) is in OSPF Full state.",
          "Staff browse fine, meaning the issue lives specifically inside the Guest VLAN20 ACL.",
          "Combine the uppercase segment name and its gateway IP with underscores inside ORION{...}."
        ]
      }',
      encode(digest(convert_to('ORION{VLAN20_10_20_0_1}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M23: Cloud VPC / Azure VNet CIDR Planning (Subnetting Workbench)
    (
      23,
      'lab-m23-aws-vpc-azure-vnet',
      'Cloud VPC / VNet CIDR & Route Table Drill',
      'subnetting',
      'Plan public and private /24 subnets inside a 10.50.0.0/16 cloud VPC/VNet and check Internet Gateway, NAT Gateway, and Site-to-Site VPN concepts.',
      '{
        "mode": "cloud_vpc",
        "cidrs": ["/16", "/24"],
        "title": "Cloud VPC / VNet Planning Drill",
        "description": "Use the subnet explorer to verify 10.50.0.0/16 divisions, then answer five plain-English AWS VPC / Azure VNet architecture questions. Score 80% or higher to pass.",
        "questions": [
          {
            "id": "cloud-q1",
            "cidrBlock": "VPC 10.50.0.0/16 -> /24 subnets",
            "prompt": "How many usable host IPs does a standard /24 cloud subnet provide (ignoring cloud-reserved extras for this classic CIDR math)?",
            "answer": "254",
            "placeholder": "Example: 254",
            "explanation": "In standard IPv4 CIDR math, a /24 leaves 8 host bits (256 total minus 2 reserved = 254 usable). Cloud providers also reserve a few extra internal IPs per subnet."
          },
          {
            "id": "cloud-q2",
            "cidrBlock": "Public Subnet A: 10.50.1.0/24",
            "prompt": "What is the broadcast address of public subnet 10.50.1.0/24?",
            "answer": "10.50.1.255",
            "placeholder": "Example: 10.50.1.255",
            "explanation": "A /24 spans .0 through .255 in the fourth octet, making 10.50.1.255 the broadcast address."
          },
          {
            "id": "cloud-q3",
            "cidrBlock": "Public Subnet Route Table",
            "prompt": "Which 3-letter AWS gateway acronym makes a subnet public when targeted by 0.0.0.0/0?",
            "answer": "IGW",
            "placeholder": "Example: IGW",
            "explanation": "An Internet Gateway (IGW) gives public subnets direct two-way internet reachability when 0.0.0.0/0 points to it."
          },
          {
            "id": "cloud-q4",
            "cidrBlock": "Private Database Subnet: 10.50.10.0/24",
            "prompt": "Which 3-letter gateway type lets private database instances reach the internet outbound for updates without exposing them inbound?",
            "answer": "NAT",
            "placeholder": "Example: NAT",
            "explanation": "A NAT Gateway (placed inside a public subnet) lets private workloads initiate outbound downloads while blocking unsolicited inbound internet traffic."
          },
          {
            "id": "cloud-q5",
            "cidrBlock": "Office-to-Cloud Connectivity",
            "prompt": "What 3-letter encrypted tunnel connects a physical office router directly to an AWS VPC or Azure VNet?",
            "answer": "VPN",
            "placeholder": "Example: VPN",
            "explanation": "A Site-to-Site IPsec VPN securely links non-overlapping office LANs directly to cloud VPC/VNet private subnets."
          }
        ]
      }',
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
