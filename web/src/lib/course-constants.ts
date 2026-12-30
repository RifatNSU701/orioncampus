export const NETWORKING_COURSE_SLUG = "complete-networking-mastery";
export const CYBERSECURITY_COURSE_SLUG = "complete-cybersecurity-mastery";

export interface YearMilestoneMeta {
  yearNumber: number;
  label: string;
  roleTitle: string;
  summary: string;
  phaseRange: string;
  moduleRange: string;
}

export const CYBERSECURITY_YEAR_META: YearMilestoneMeta[] = [
  {
    yearNumber: 1,
    label: "Year 1",
    roleTitle: "Jr. Security Analyst",
    summary:
      "Build core defensive habits across threat modeling, Linux and Windows internals, traffic forensics, cryptography, and Zero Trust IAM.",
    phaseRange: "Phases 1-4",
    moduleRange: "M01-M16",
  },
  {
    yearNumber: 2,
    label: "Year 2",
    roleTitle: "Bug Bounty Hunter & SOC Analyst",
    summary:
      "Master OWASP web testing, white-box auditing, Splunk and Elastic SIEM engineering, Sigma/YARA detections, and full disk/memory DFIR.",
    phaseRange: "Phases 5-8",
    moduleRange: "M17-M32",
  },
  {
    yearNumber: 3,
    label: "Year 3",
    roleTitle: "Penetration Tester, Red Team & Cloud Engineer",
    summary:
      "Run scoped enterprise pentests, Active Directory security assessments, purple-team evasion checks, cloud defense, Kubernetes, and DevSecOps.",
    phaseRange: "Phases 9-12",
    moduleRange: "M33-M48",
  },
  {
    yearNumber: 4,
    label: "Year 4",
    roleTitle: "Principal Security Researcher & Architect",
    summary:
      "Explore binary exploitation, malware unpacking, hardware side channels, mobile/IoT/OT safety, AI/LLM security, formal methods, and GRC leadership.",
    phaseRange: "Phases 13-16",
    moduleRange: "M49-M64",
  },
];
