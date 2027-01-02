export const NETWORKING_COURSE_SLUG = "complete-networking-mastery";
export const CYBERSECURITY_COURSE_SLUG = "complete-cybersecurity-mastery";
export const ISAD_COURSE_SLUG = "complete-isad-mastery";
export const ISAD_SECTOR_SLUG = "systems-analysis-design";
export const PHYSICS_COURSE_SLUG = "elementary-physics";
export const PHYSICS_SECTOR_SLUG = "physics";
export const AI_COURSE_SLUG = "artificial-intelligence";
export const AI_SECTOR_SLUG = "artificial-intelligence";

export const STANDARD_COURSE_TITLES: Record<string, string> = {
  [NETWORKING_COURSE_SLUG]: "Computer Networking",
  [CYBERSECURITY_COURSE_SLUG]: "Cybersecurity",
  [ISAD_COURSE_SLUG]: "Information System Analysis and Design",
  [PHYSICS_COURSE_SLUG]: "Elementary Physics",
  [AI_COURSE_SLUG]: "Artificial Intelligence",
};

export function getStandardCourseTitle(
  slug: string,
  fallback?: string | null
): string {
  return STANDARD_COURSE_TITLES[slug] ?? fallback?.trim() ?? slug;
}

export function getCourseTrackSlug(courseSlug: string): string {
  if (courseSlug === CYBERSECURITY_COURSE_SLUG) return "cybersecurity";
  if (courseSlug === ISAD_COURSE_SLUG) return ISAD_SECTOR_SLUG;
  if (courseSlug === PHYSICS_COURSE_SLUG) return PHYSICS_SECTOR_SLUG;
  if (courseSlug === AI_COURSE_SLUG) return AI_SECTOR_SLUG;
  return "networking";
}

export interface ClassMilestoneMeta {
  classNumber: number;
  label: string;
  roleTitle: string;
  summary: string;
  phaseRange: string;
  moduleRange: string;
}

export const ISAD_CLASS_META: ClassMilestoneMeta[] = [
  {
    classNumber: 1,
    label: "Class 1",
    roleTitle: "Foundations, Scheduling, Requirements & Process Modeling",
    summary:
      "Turn business goals into structured plans using SDLC, WBS, feasibility, CPM/PERT math, testable SRS documents, Use Cases, and Activity Diagrams.",
    phaseRange: "Phases 1-4",
    moduleRange: "M01-M12",
  },
  {
    classNumber: 2,
    label: "Class 2",
    roleTitle: "UML Design, Architecture, Data Flow, EVM & Risk",
    summary:
      "Design complete software blueprints with State, Class, Sequence, Component, and Deployment diagrams, balanced DFDs, EVM forecasting, and risk governance.",
    phaseRange: "Phases 5-8",
    moduleRange: "M13-M25",
  },
];

export const CYBERSECURITY_CLASS_META: ClassMilestoneMeta[] = [
  {
    classNumber: 1,
    label: "Class 1",
    roleTitle: "Jr. Security Analyst",
    summary:
      "Build core defensive habits across threat modeling, Linux and Windows internals, traffic forensics, cryptography, and Zero Trust IAM.",
    phaseRange: "Phases 1-4",
    moduleRange: "M01-M16",
  },
  {
    classNumber: 2,
    label: "Class 2",
    roleTitle: "Bug Bounty Hunter & SOC Analyst",
    summary:
      "Master OWASP web testing, white-box auditing, Splunk and Elastic SIEM engineering, Sigma/YARA detections, and full disk/memory DFIR.",
    phaseRange: "Phases 5-8",
    moduleRange: "M17-M32",
  },
  {
    classNumber: 3,
    label: "Class 3",
    roleTitle: "Penetration Tester, Red Team & Cloud Engineer",
    summary:
      "Run scoped enterprise pentests, Active Directory security assessments, purple-team evasion checks, cloud defense, Kubernetes, and DevSecOps.",
    phaseRange: "Phases 9-12",
    moduleRange: "M33-M48",
  },
  {
    classNumber: 4,
    label: "Class 4",
    roleTitle: "Principal Security Researcher & Architect",
    summary:
      "Explore binary exploitation, malware unpacking, hardware side channels, mobile/IoT/OT safety, AI/LLM security, formal methods, and GRC leadership.",
    phaseRange: "Phases 13-16",
    moduleRange: "M49-M64",
  },
];
