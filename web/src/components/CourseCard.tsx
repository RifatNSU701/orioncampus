import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  FlaskConical,
  Layers,
} from "lucide-react";
import {
  AI_SECTOR_SLUG,
  ISAD_SECTOR_SLUG,
  PHYSICS_SECTOR_SLUG,
} from "@/lib/course-constants";
import { BrandLogo } from "@/components/BrandLogo";

export interface CourseCardProps {
  slug: string;
  sectorSlug: string;
  title: string;
  description: string;
  href: string;
  tags: string[];
  classesLabel?: string;
  modulesCount: number;
  labsCount: number;
  examsLabel: string;
  hasCertificate?: boolean;
  lessonsCompleted?: number;
  lessonsTotal?: number;
  showProgress?: boolean;
  ctaLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

function NetworkingCoverArt() {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Computer Networking topology illustration"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="net-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="#FAF9F6" />
      <rect width="640" height="360" fill="url(#net-grid)" opacity="0.7" />

      {/* Layered architectural backdrop band */}
      <rect
        x="44"
        y="46"
        width="552"
        height="268"
        rx="14"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      <rect x="44" y="46" width="552" height="40" rx="14" fill="#EFF4FC" />
      <rect x="44" y="72" width="552" height="14" fill="#EFF4FC" />
      <line
        x1="44"
        y1="86"
        x2="596"
        y2="86"
        stroke="#DBEAFE"
        strokeWidth="1.5"
      />

      {/* Top label chips */}
      <circle cx="68" cy="66" r="4.5" fill="#1B3B8C" />
      <rect x="82" y="61" width="96" height="10" rx="5" fill="#1B3B8C" opacity="0.2" />
      <rect x="488" y="58" width="84" height="16" rx="8" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="1" />
      <circle cx="502" cy="66" r="3" fill="#15803D" />
      <rect x="512" y="63" width="46" height="6" rx="3" fill="#15803D" opacity="0.55" />

      {/* Mesh links */}
      <path d="M 156 150 L 320 150" stroke="#1B3B8C" strokeWidth="2.5" />
      <path d="M 320 150 L 484 150" stroke="#1B3B8C" strokeWidth="2.5" />
      <path d="M 156 150 L 238 248" stroke="#CBD5E1" strokeWidth="2" />
      <path d="M 320 150 L 238 248" stroke="#1B3B8C" strokeWidth="2" strokeDasharray="6 5" />
      <path d="M 320 150 L 402 248" stroke="#1B3B8C" strokeWidth="2" />
      <path d="M 484 150 L 402 248" stroke="#B45309" strokeWidth="2" strokeDasharray="5 5" opacity="0.75" />
      <path d="M 238 248 L 402 248" stroke="#94A3B8" strokeWidth="2" />

      {/* Subnet highlight boxes */}
      <rect x="190" y="139" width="76" height="22" rx="6" fill="#EFF4FC" stroke="#BFDBFE" strokeWidth="1" />
      <text
        x="228"
        y="153"
        textAnchor="middle"
        fontSize="10"
        fontFamily="monospace"
        fill="#1B3B8C"
      >
        VLAN 10
      </text>
      <rect x="366" y="139" width="76" height="22" rx="6" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="1" />
      <text
        x="404"
        y="153"
        textAnchor="middle"
        fontSize="10"
        fontFamily="monospace"
        fill="#15803D"
      >
        OSPF OK
      </text>

      {/* Core Node */}
      <rect x="284" y="114" width="72" height="72" rx="14" fill="#1B3B8C" />
      <circle cx="320" cy="150" r="18" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.9" />
      <line x1="302" y1="150" x2="338" y2="150" stroke="#FFFFFF" strokeWidth="2" />
      <line x1="320" y1="132" x2="320" y2="168" stroke="#FFFFFF" strokeWidth="2" />

      {/* Left Access Node */}
      <rect x="122" y="124" width="68" height="52" rx="10" fill="#FFFFFF" stroke="#1B3B8C" strokeWidth="2" />
      <rect x="136" y="141" width="40" height="8" rx="2" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1" />
      <circle cx="144" cy="161" r="2.5" fill="#15803D" />
      <circle cx="154" cy="161" r="2.5" fill="#1B3B8C" />
      <circle cx="164" cy="161" r="2.5" fill="#CBD5E1" />

      {/* Right Gateway Node */}
      <rect x="450" y="124" width="68" height="52" rx="10" fill="#FFFFFF" stroke="#1B3B8C" strokeWidth="2" />
      <rect x="464" y="141" width="40" height="8" rx="2" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1" />
      <circle cx="472" cy="161" r="2.5" fill="#15803D" />
      <circle cx="482" cy="161" r="2.5" fill="#15803D" />
      <circle cx="492" cy="161" r="2.5" fill="#B45309" />

      {/* Bottom Nodes */}
      <rect x="190" y="226" width="96" height="44" rx="8" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="238"
        y="252"
        textAnchor="middle"
        fontSize="11"
        fontFamily="monospace"
        fill="#0F172A"
      >
        10.10.0.0/24
      </text>

      <rect x="354" y="226" width="96" height="44" rx="8" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="402"
        y="252"
        textAnchor="middle"
        fontSize="11"
        fontFamily="monospace"
        fill="#0F172A"
      >
        VPC 172.16/16
      </text>

      {/* Packet token dots */}
      <circle cx="288" cy="200" r="4.5" fill="#1B3B8C" />
      <circle cx="456" cy="206" r="4" fill="#B45309" />

      {/* Bottom metric caption */}
      <text
        x="68"
        y="296"
        fontSize="10"
        fontFamily="monospace"
        fill="#64748B"
      >
        L2 SWITCHING &middot; L3 ROUTING &middot; ISP &amp; CLOUD
      </text>
    </svg>
  );
}

function CybersecurityCoverArt() {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Cybersecurity defense-in-depth illustration"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="cyber-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="#FAF9F6" />
      <rect width="640" height="360" fill="url(#cyber-grid)" opacity="0.7" />

      {/* Frame */}
      <rect
        x="44"
        y="46"
        width="552"
        height="268"
        rx="14"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      <rect x="44" y="46" width="552" height="40" rx="14" fill="#F1F5F9" />
      <rect x="44" y="72" width="552" height="14" fill="#F1F5F9" />
      <line
        x1="44"
        y1="86"
        x2="596"
        y2="86"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />

      {/* Top label chips */}
      <circle cx="68" cy="66" r="4.5" fill="#0F172A" />
      <rect x="82" y="61" width="110" height="10" rx="5" fill="#0F172A" opacity="0.16" />
      <rect x="476" y="58" width="96" height="16" rx="8" fill="#EFF4FC" stroke="#BFDBFE" strokeWidth="1" />
      <circle cx="490" cy="66" r="3" fill="#1B3B8C" />
      <rect x="500" y="63" width="58" height="6" rx="3" fill="#1B3B8C" opacity="0.55" />

      {/* Concentric Defense-in-Depth Rings */}
      <circle cx="320" cy="190" r="88" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="6 4" />
      <circle cx="320" cy="190" r="64" fill="#EFF4FC" stroke="#BFDBFE" strokeWidth="1.5" />
      <circle cx="320" cy="190" r="42" fill="#FFFFFF" stroke="#1B3B8C" strokeWidth="2" />

      {/* Shield Silhouette in Center */}
      <path
        d="M320 160 L344 170 V191 C344 207 333 218 320 224 C307 218 296 207 296 191 V170 Z"
        fill="#1B3B8C"
      />
      <path
        d="M311 191 L317 197 L330 183"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left Pillar Cards */}
      <rect x="78" y="128" width="122" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="94" cy="146" r="4" fill="#15803D" />
      <text x="106" y="150" fontSize="10" fontFamily="monospace" fill="#0F172A">
        TLS 1.3 / PKI
      </text>
      <line x1="200" y1="146" x2="246" y2="162" stroke="#1B3B8C" strokeWidth="1.5" />

      <rect x="78" y="198" width="122" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="94" cy="216" r="4" fill="#1B3B8C" />
      <text x="106" y="220" fontSize="10" fontFamily="monospace" fill="#0F172A">
        SOC &amp; DFIR
      </text>
      <line x1="200" y1="216" x2="246" y2="206" stroke="#1B3B8C" strokeWidth="1.5" />

      {/* Right Pillar Cards */}
      <rect x="440" y="128" width="122" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="456" cy="146" r="4" fill="#B45309" />
      <text x="468" y="150" fontSize="10" fontFamily="monospace" fill="#0F172A">
        OWASP / AD
      </text>
      <line x1="440" y1="146" x2="394" y2="162" stroke="#B45309" strokeWidth="1.5" strokeDasharray="4 4" />

      <rect x="440" y="198" width="122" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="456" cy="216" r="4" fill="#15803D" />
      <text x="468" y="220" fontSize="10" fontFamily="monospace" fill="#0F172A">
        CLOUD / AI
      </text>
      <line x1="440" y1="216" x2="394" y2="206" stroke="#15803D" strokeWidth="1.5" />

      {/* Bottom caption */}
      <text
        x="68"
        y="296"
        fontSize="10"
        fontFamily="monospace"
        fill="#64748B"
      >
        DEFENSE-IN-DEPTH &middot; IDENTITY &middot; DETECTION &amp; RESEARCH
      </text>
    </svg>
  );
}

function IsadCoverArt() {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Information System Analysis and Design blueprint illustration"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="isad-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="#FAF9F6" />
      <rect width="640" height="360" fill="url(#isad-grid)" opacity="0.7" />

      {/* Blueprint Frame */}
      <rect
        x="44"
        y="46"
        width="552"
        height="268"
        rx="14"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      <rect x="44" y="46" width="552" height="40" rx="14" fill="#EFF4FC" />
      <rect x="44" y="72" width="552" height="14" fill="#EFF4FC" />
      <line
        x1="44"
        y1="86"
        x2="596"
        y2="86"
        stroke="#DBEAFE"
        strokeWidth="1.5"
      />

      <circle cx="68" cy="66" r="4.5" fill="#1B3B8C" />
      <rect x="82" y="61" width="104" height="10" rx="5" fill="#1B3B8C" opacity="0.2" />
      <rect x="478" y="58" width="94" height="16" rx="8" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1" />
      <circle cx="492" cy="66" r="3" fill="#B45309" />
      <rect x="502" y="63" width="56" height="6" rx="3" fill="#B45309" opacity="0.55" />

      {/* UML Class Box Left */}
      <rect x="78" y="116" width="138" height="92" rx="6" fill="#FFFFFF" stroke="#1B3B8C" strokeWidth="2" />
      <rect x="78" y="116" width="138" height="28" rx="6" fill="#1B3B8C" />
      <rect x="78" y="132" width="138" height="12" fill="#1B3B8C" />
      <text x="147" y="134" textAnchor="middle" fontSize="11" fontWeight="bold" fontFamily="monospace" fill="#FFFFFF">
        OrderService
      </text>
      <line x1="78" y1="176" x2="216" y2="176" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="92" y="155" width="92" height="6" rx="3" fill="#CBD5E1" />
      <rect x="92" y="165" width="68" height="5" rx="2.5" fill="#E2E8F0" />
      <rect x="92" y="187" width="82" height="6" rx="3" fill="#94A3B8" />
      <rect x="92" y="197" width="54" height="5" rx="2.5" fill="#CBD5E1" />

      {/* Composition Diamond Connector */}
      <polygon points="216,162 228,154 240,162 228,170" fill="#1B3B8C" />
      <line x1="240" y1="162" x2="278" y2="162" stroke="#1B3B8C" strokeWidth="2" />

      {/* Center Process / DFD Box */}
      <rect x="278" y="122" width="114" height="80" rx="12" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
      <line x1="278" y1="148" x2="392" y2="148" stroke="#1B3B8C" strokeWidth="1.5" />
      <text x="335" y="139" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#1B3B8C">
        1.0
      </text>
      <text x="335" y="170" textAnchor="middle" fontSize="11" fontWeight="bold" fontFamily="sans-serif" fill="#0F172A">
        Validate
      </text>
      <text x="335" y="186" textAnchor="middle" fontSize="11" fontFamily="sans-serif" fill="#475569">
        Process
      </text>

      {/* Connector to Right Node */}
      <line x1="392" y1="162" x2="438" y2="162" stroke="#15803D" strokeWidth="2" />
      <polygon points="438,156 449,162 438,168" fill="#15803D" />

      {/* Right Data Store */}
      <line x1="450" y1="136" x2="562" y2="136" stroke="#15803D" strokeWidth="2" />
      <line x1="450" y1="188" x2="562" y2="188" stroke="#15803D" strokeWidth="2" />
      <line x1="450" y1="136" x2="450" y2="188" stroke="#15803D" strokeWidth="2" />
      <rect x="452" y="138" width="108" height="48" fill="#F0FDF4" />
      <text x="466" y="159" fontSize="10" fontFamily="monospace" fill="#15803D">
        D1
      </text>
      <text x="466" y="175" fontSize="11" fontWeight="bold" fontFamily="sans-serif" fill="#0F172A">
        System Ledger
      </text>

      {/* Mini CPM Critical Path Track */}
      <line x1="100" y1="248" x2="538" y2="248" stroke="#E2E8F0" strokeWidth="3" />
      <line x1="100" y1="248" x2="368" y2="248" stroke="#B45309" strokeWidth="3" />
      <circle cx="100" cy="248" r="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
      <text x="100" y="252" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#B45309">
        A
      </text>
      <circle cx="234" cy="248" r="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
      <text x="234" y="252" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#B45309">
        B
      </text>
      <circle cx="368" cy="248" r="10" fill="#B45309" />
      <text x="368" y="252" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#FFFFFF">
        C
      </text>
      <circle cx="538" cy="248" r="10" fill="#15803D" />
      <text x="538" y="252" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#FFFFFF">
        G
      </text>
      <rect x="404" y="237" width="98" height="22" rx="6" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1" />
      <text x="453" y="251" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#475569">
        SLACK = 0
      </text>

      {/* Bottom caption */}
      <text
        x="68"
        y="296"
        fontSize="10"
        fontFamily="monospace"
        fill="#64748B"
      >
        SDLC &middot; CPM / PERT &middot; UML &middot; DFD &middot; EVM &amp; RISK
      </text>
    </svg>
  );
}

function PhysicsCoverArt() {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Elementary Physics orbital, wave, and optics illustration"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="640" height="360" fill="#FAF9F6" />
      <rect
        x="44"
        y="46"
        width="552"
        height="268"
        rx="14"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      <rect x="44" y="46" width="552" height="40" rx="14" fill="#EFF4FC" />
      <rect x="44" y="72" width="552" height="14" fill="#EFF4FC" />
      <line x1="44" y1="86" x2="596" y2="86" stroke="#DBEAFE" strokeWidth="1.5" />

      <circle cx="68" cy="66" r="4.5" fill="#1B3B8C" />
      <rect x="82" y="61" width="108" height="10" rx="5" fill="#1B3B8C" opacity="0.2" />
      <rect x="468" y="58" width="104" height="16" rx="8" fill="#F0FDF4" stroke="#BBF7D0" />
      <text x="520" y="69" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#15803D">
        21 VISUAL LABS
      </text>

      {/* Orbital ellipses */}
      <g transform="translate(215, 194)">
        <ellipse rx="84" ry="30" fill="none" stroke="#1B3B8C" strokeWidth="2" transform="rotate(-24)" />
        <ellipse rx="84" ry="30" fill="none" stroke="#B45309" strokeWidth="1.8" strokeDasharray="5 4" transform="rotate(34)" />
        <circle r="14" fill="#1B3B8C" />
        <circle cx="64" cy="-36" r="6" fill="#15803D" />
        <circle cx="-58" cy="-26" r="5" fill="#B45309" />
      </g>

      {/* Sine wave & prism accent */}
      <path
        d="M 342 184 Q 372 132 402 184 T 462 184 T 522 184 T 572 184"
        fill="none"
        stroke="#1B3B8C"
        strokeWidth="2.8"
      />
      <line x1="342" y1="184" x2="572" y2="184" stroke="#CBD5E1" strokeDasharray="4 4" />
      <text x="342" y="250" fontSize="10" fontFamily="monospace" fill="#475569">
        F = m a &middot; E = h f &middot; P V = n R T
      </text>
      <text x="68" y="296" fontSize="10" fontFamily="monospace" fill="#64748B">
        MECHANICS &middot; WAVES &middot; THERMO &middot; EM &middot; OPTICS &middot; QUANTUM
      </text>
    </svg>
  );
}

function AICoverArt() {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Artificial Intelligence search tree, neural graph, and probability node illustration"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="640" height="360" fill="#FAF9F6" />
      <rect
        x="44"
        y="46"
        width="552"
        height="268"
        rx="14"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      <rect x="44" y="46" width="552" height="40" rx="14" fill="#EFF4FC" />
      <rect x="44" y="72" width="552" height="14" fill="#EFF4FC" />
      <line x1="44" y1="86" x2="596" y2="86" stroke="#DBEAFE" strokeWidth="1.5" />

      <circle cx="68" cy="66" r="4.5" fill="#1B3B8C" />
      <rect x="82" y="61" width="116" height="10" rx="5" fill="#1B3B8C" opacity="0.2" />
      <rect x="454" y="58" width="118" height="16" rx="8" fill="#F0FDF4" stroke="#BBF7D0" />
      <text x="513" y="69" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#15803D">
        72 INTERACTIVE SIMS
      </text>

      {/* Left: Search Tree Motif */}
      <g stroke="#CBD5E1" strokeWidth="2">
        <line x1="158" y1="126" x2="108" y2="182" />
        <line x1="158" y1="126" x2="208" y2="182" stroke="#15803D" strokeWidth="2.6" />
        <line x1="108" y1="182" x2="84" y2="236" />
        <line x1="108" y1="182" x2="132" y2="236" />
        <line x1="208" y1="182" x2="184" y2="236" />
        <line x1="208" y1="182" x2="234" y2="236" stroke="#15803D" strokeWidth="2.6" />
      </g>
      <circle cx="158" cy="126" r="11" fill="#1B3B8C" />
      <circle cx="108" cy="182" r="9" fill="#FFFFFF" stroke="#1B3B8C" strokeWidth="2" />
      <circle cx="208" cy="182" r="9" fill="#15803D" />
      <circle cx="84" cy="236" r="7" fill="#FAF9F6" stroke="#94A3B8" strokeWidth="1.8" />
      <circle cx="132" cy="236" r="7" fill="#FAF9F6" stroke="#94A3B8" strokeWidth="1.8" />
      <circle cx="184" cy="236" r="7" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.8" />
      <circle cx="234" cy="236" r="9" fill="#15803D" />

      {/* Center divider */}
      <line x1="286" y1="112" x2="286" y2="262" stroke="#E2E8F0" strokeDasharray="4 4" />

      {/* Right: Layered Neural & Probability Graph */}
      <g stroke="#CBD5E1" strokeWidth="1.5">
        <line x1="340" y1="138" x2="432" y2="124" />
        <line x1="340" y1="138" x2="432" y2="184" stroke="#1B3B8C" strokeWidth="2" />
        <line x1="340" y1="184" x2="432" y2="124" />
        <line x1="340" y1="184" x2="432" y2="244" />
        <line x1="340" y1="230" x2="432" y2="184" />
        <line x1="340" y1="230" x2="432" y2="244" />
        <line x1="432" y1="124" x2="528" y2="154" />
        <line x1="432" y1="184" x2="528" y2="154" stroke="#1B3B8C" strokeWidth="2.2" />
        <line x1="432" y1="184" x2="528" y2="214" />
        <line x1="432" y1="244" x2="528" y2="214" stroke="#B45309" strokeWidth="2" />
      </g>
      <circle cx="340" cy="138" r="9" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
      <circle cx="340" cy="184" r="9" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
      <circle cx="340" cy="230" r="9" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
      <circle cx="432" cy="124" r="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <circle cx="432" cy="184" r="11" fill="#1B3B8C" />
      <circle cx="432" cy="244" r="10" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
      <circle cx="528" cy="154" r="11" fill="#15803D" />
      <circle cx="528" cy="214" r="11" fill="#B45309" />

      <text x="68" y="296" fontSize="10" fontFamily="monospace" fill="#64748B">
        SEARCH &middot; CSP &middot; GAME THEORY &middot; LOGIC &middot; BAYES &middot; DEEP VISION &middot; XAI
      </text>
    </svg>
  );
}

function DisciplineCover({ sectorSlug }: { sectorSlug: string }) {
  if (sectorSlug === "cybersecurity") {
    return <CybersecurityCoverArt />;
  }
  if (sectorSlug === ISAD_SECTOR_SLUG) {
    return <IsadCoverArt />;
  }
  if (sectorSlug === PHYSICS_SECTOR_SLUG) {
    return <PhysicsCoverArt />;
  }
  if (sectorSlug === AI_SECTOR_SLUG) {
    return <AICoverArt />;
  }
  return <NetworkingCoverArt />;
}

export function CourseCard({
  sectorSlug,
  title,
  description,
  href,
  tags,
  classesLabel,
  modulesCount,
  labsCount,
  examsLabel,
  hasCertificate = true,
  lessonsCompleted = 0,
  lessonsTotal = 0,
  showProgress = false,
  ctaLabel,
  secondaryHref,
  secondaryLabel,
}: CourseCardProps) {
  const effectiveTotal = lessonsTotal > 0 ? lessonsTotal : modulesCount;
  const pct =
    effectiveTotal > 0
      ? Math.min(100, Math.round((lessonsCompleted / effectiveTotal) * 100))
      : 0;
  const resolvedCta =
    ctaLabel ??
    (showProgress && lessonsCompleted > 0 ? "Continue Course" : "Open Course");

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B3B8C]/60 hover:shadow-[0_12px_28px_-14px_rgba(27,59,140,0.22)]">
      {/* 16:9 Discipline Cover Banner */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="block aspect-[16/9] w-full overflow-hidden border-b border-[#E2E8F0] bg-[#FAF9F6]"
      >
        <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]">
          <DisciplineCover sectorSlug={sectorSlug} />
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          {/* Provider Row (Coursera-inspired) */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BrandLogo size="xs" />
            </div>
            <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
              Active
            </span>
          </div>

          {/* Standard Title */}
          <h3 className="mt-4 font-serif text-xl leading-snug font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C] sm:text-[1.35rem]">
            <Link href={href} className="hover:underline hover:decoration-[#1B3B8C]/40 hover:underline-offset-4">
              {title}
            </Link>
          </h3>

          {/* Concise 2-line Description */}
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#475569]">
            {description}
          </p>

          {/* Skill / Scope Tags */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#334155]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5">
          {/* Optional Signed-In Progress Bar */}
          {showProgress && effectiveTotal > 0 && (
            <div className="mb-4 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#475569] tabular-nums">
                <span>
                  {lessonsCompleted} of {effectiveTotal} lessons completed
                </span>
                <span className="font-mono text-[#0F172A]">{pct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full ${
                    pct >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}

          {/* Bottom Structured Metadata Strip */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#E2E8F0] pt-4 text-[11px] font-medium text-[#475569] tabular-nums">
            {classesLabel && (
              <span className="inline-flex items-center gap-1">
                <Layers
                  className="h-3.5 w-3.5 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                {classesLabel}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <BookOpen
                className="h-3.5 w-3.5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              {modulesCount} Modules
            </span>
            <span className="inline-flex items-center gap-1">
              <FlaskConical
                className="h-3.5 w-3.5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              {labsCount} Labs
            </span>
            {hasCertificate && (
              <span className="inline-flex items-center gap-1 text-[#15803D]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Certificate
              </span>
            )}
          </div>

          <p className="mt-1.5 font-mono text-[10px] text-[#64748B] uppercase">
            {examsLabel}
          </p>

          {/* Action Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] sm:text-sm"
            >
              <span>{resolvedCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {secondaryHref && secondaryLabel && (
              <Link
                href={secondaryHref}
                className="text-xs font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
