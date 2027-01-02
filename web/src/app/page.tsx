import { Suspense } from "react";
import Link from "next/link";
import { createClient as createAnonClient } from "@supabase/supabase-js";
import {
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Cog,
  Dna,
  FlaskConical,
  Layers,
  Network,
  PlayCircle,
  Search,
  Shield,
  Terminal,
} from "lucide-react";
import {
  AI_COURSE_SLUG,
  AI_SECTOR_SLUG,
  CYBERSECURITY_COURSE_SLUG,
  getStandardCourseTitle,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
  PHYSICS_COURSE_SLUG,
  PHYSICS_SECTOR_SLUG,
} from "@/lib/course-constants";
import { CourseCard, type CourseCardProps } from "@/components/CourseCard";
import { HeroPrimaryCta } from "@/components/HeroPrimaryCta";

interface LiveIndexCourse {
  slug: string;
  sectorSlug: string;
  title: string;
  modulesCount: number;
  labsCount: number;
  examsLabel: string;
  href: string;
}

const DEFAULT_INDEX_COURSES: LiveIndexCourse[] = [
  {
    slug: NETWORKING_COURSE_SLUG,
    sectorSlug: "networking",
    title: "Computer Networking",
    modulesCount: 23,
    labsCount: 23,
    examsLabel: "1 Final Assessment",
    href: `/courses/${NETWORKING_COURSE_SLUG}`,
  },
  {
    slug: CYBERSECURITY_COURSE_SLUG,
    sectorSlug: "cybersecurity",
    title: "Cybersecurity",
    modulesCount: 64,
    labsCount: 64,
    examsLabel: "4 Class + 1 Final",
    href: `/courses/${CYBERSECURITY_COURSE_SLUG}`,
  },
  {
    slug: ISAD_COURSE_SLUG,
    sectorSlug: ISAD_SECTOR_SLUG,
    title: "Information System Analysis and Design",
    modulesCount: 25,
    labsCount: 25,
    examsLabel: "2 Class + 1 Final",
    href: `/courses/${ISAD_COURSE_SLUG}`,
  },
  {
    slug: PHYSICS_COURSE_SLUG,
    sectorSlug: PHYSICS_SECTOR_SLUG,
    title: "Elementary Physics",
    modulesCount: 21,
    labsCount: 21,
    examsLabel: "4-Tier + 1 Final",
    href: `/courses/${PHYSICS_COURSE_SLUG}`,
  },
  {
    slug: AI_COURSE_SLUG,
    sectorSlug: AI_SECTOR_SLUG,
    title: "Artificial Intelligence",
    modulesCount: 18,
    labsCount: 18,
    examsLabel: "3-Tier + 1 Final",
    href: `/courses/${AI_COURSE_SLUG}`,
  },
];

async function fetchLiveIndexCourses(): Promise<LiveIndexCourse[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return DEFAULT_INDEX_COURSES;

  try {
    const supabase = createAnonClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [coursesRes, modulesRes, labsRes, examsRes] = await Promise.all([
      supabase
        .from("courses")
        .select("id, slug, title")
        .eq("is_published", true),
      supabase.from("modules").select("id, course_id"),
      supabase.from("labs_public").select("id, module_id"),
      supabase.from("exams").select("course_id, exam_type"),
    ]);

    if (coursesRes.error || !coursesRes.data || coursesRes.data.length === 0) {
      return DEFAULT_INDEX_COURSES;
    }

    const order = [
      NETWORKING_COURSE_SLUG,
      CYBERSECURITY_COURSE_SLUG,
      ISAD_COURSE_SLUG,
      PHYSICS_COURSE_SLUG,
      AI_COURSE_SLUG,
    ];

    const moduleCourseMap = new Map<string, string>();
    const modCountMap = new Map<string, number>();
    for (const m of modulesRes.data ?? []) {
      moduleCourseMap.set(m.id, m.course_id);
      modCountMap.set(m.course_id, (modCountMap.get(m.course_id) ?? 0) + 1);
    }

    const labCountMap = new Map<string, number>();
    for (const l of labsRes.data ?? []) {
      const cId = moduleCourseMap.get(l.module_id);
      if (cId) {
        labCountMap.set(cId, (labCountMap.get(cId) ?? 0) + 1);
      }
    }

    const classExamMap = new Map<string, number>();
    const finalExamMap = new Map<string, number>();
    for (const e of examsRes.data ?? []) {
      if (e.exam_type === "class_final") {
        classExamMap.set(e.course_id, (classExamMap.get(e.course_id) ?? 0) + 1);
      } else {
        finalExamMap.set(e.course_id, (finalExamMap.get(e.course_id) ?? 0) + 1);
      }
    }

    const mapped: LiveIndexCourse[] = coursesRes.data.map((row) => {
      const classCount = classExamMap.get(row.id) ?? 0;
      const finalCount = finalExamMap.get(row.id) ?? 0;
      const examsLabel =
        classCount > 0
          ? `${classCount} Class + ${finalCount || 1} Final`
          : "1 Final Assessment";

      const sectorSlug =
        row.slug === CYBERSECURITY_COURSE_SLUG
          ? "cybersecurity"
          : row.slug === ISAD_COURSE_SLUG
            ? ISAD_SECTOR_SLUG
            : row.slug === PHYSICS_COURSE_SLUG
              ? PHYSICS_SECTOR_SLUG
              : row.slug === AI_COURSE_SLUG
                ? AI_SECTOR_SLUG
                : "networking";

      return {
        slug: row.slug,
        sectorSlug,
        title: getStandardCourseTitle(row.slug, row.title),
        modulesCount: modCountMap.get(row.id) ?? 0,
        labsCount: labCountMap.get(row.id) ?? 0,
        examsLabel,
        href: `/courses/${row.slug}`,
      };
    });

    mapped.sort((a, b) => {
      const ai = order.indexOf(a.slug);
      const bi = order.indexOf(b.slug);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return a.title.localeCompare(b.title);
    });

    return mapped;
  } catch {
    return DEFAULT_INDEX_COURSES;
  }
}

function CurriculumIndexCardContent({
  courses,
}: {
  courses: LiveIndexCourse[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#FAF9F6] px-6 py-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            Curriculum Index
          </p>
          <p className="mt-0.5 font-serif text-lg font-semibold text-[#0F172A]">
            Active Academic Programs
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
          {courses.length} Active
        </span>
      </div>

      <ul className="divide-y divide-[#E2E8F0]">
        {courses.map((course) => {
          const Icon =
            course.sectorSlug === "cybersecurity"
              ? Shield
              : course.sectorSlug === ISAD_SECTOR_SLUG
                ? Layers
                : course.sectorSlug === PHYSICS_SECTOR_SLUG
                  ? Atom
                  : Network;
          return (
            <li key={course.slug}>
              <Link
                href={course.href}
                className="group flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-[#FAF9F6]"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                      {course.title}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#475569] tabular-nums">
                      {course.modulesCount} modules &middot; {course.labsCount}{" "}
                      labs &middot; {course.examsLabel}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1B3B8C]"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#FAF9F6] px-6 py-3 text-xs text-[#475569]">
        <span>Sequential prerequisites enforced</span>
        <Link
          href="/exam"
          className="font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
        >
          Assessment rules
        </Link>
      </div>
    </div>
  );
}

async function LiveCurriculumIndexCard() {
  const courses = await fetchLiveIndexCourses();
  return <CurriculumIndexCardContent courses={courses} />;
}

const platformMetrics = [
  { value: "4", label: "Academic Disciplines" },
  { value: "133", label: "Structured Modules" },
  { value: "112", label: "Applied Labs" },
  { value: "45", label: "Interactive Visuals" },
  { value: "Verifiable", label: "Credentials" },
];

const academicPrograms: CourseCardProps[] = [
  {
    slug: NETWORKING_COURSE_SLUG,
    sectorSlug: "networking",
    title: getStandardCourseTitle(NETWORKING_COURSE_SLUG),
    description:
      "Study how devices interconnect, allocate addresses, route traffic across enterprise and ISP backbones, and govern cloud VPC topologies.",
    href: `/courses/${NETWORKING_COURSE_SLUG}`,
    tags: ["IPv4 & Subnetting", "OSPF & VLANs", "MikroTik ISP", "Cloud VPC"],
    classesLabel: "8 Phases",
    modulesCount: 23,
    labsCount: 23,
    examsLabel: "1 Final Assessment · Verifiable Credential",
    hasCertificate: true,
    ctaLabel: "View Program",
  },
  {
    slug: CYBERSECURITY_COURSE_SLUG,
    sectorSlug: "cybersecurity",
    title: getStandardCourseTitle(CYBERSECURITY_COURSE_SLUG),
    description:
      "Advance across four classes from security operations and web defense through incident response, enterprise identity, cloud safety, and AI governance.",
    href: `/courses/${CYBERSECURITY_COURSE_SLUG}`,
    tags: ["SOC & DFIR", "Web Security", "Active Directory", "AI Security"],
    classesLabel: "4 Classes · 16 Phases",
    modulesCount: 64,
    labsCount: 64,
    examsLabel: "4 Class + 1 Final Assessment · Verifiable Credential",
    hasCertificate: true,
    ctaLabel: "View Program",
  },
  {
    slug: ISAD_COURSE_SLUG,
    sectorSlug: ISAD_SECTOR_SLUG,
    title: getStandardCourseTitle(ISAD_COURSE_SLUG),
    description:
      "Examine SDLC governance, feasibility analysis, CPM and PERT scheduling, requirements specification, UML modeling, balanced DFDs, EVM, and risk.",
    href: `/courses/${ISAD_COURSE_SLUG}`,
    tags: ["CPM / PERT", "SRS & Use Cases", "UML & DFD", "EVM & Risk"],
    classesLabel: "2 Classes · 8 Phases",
    modulesCount: 25,
    labsCount: 25,
    examsLabel: "2 Class + 1 Final Assessment · Verifiable Credential",
    hasCertificate: true,
    ctaLabel: "View Program",
  },
  {
    slug: PHYSICS_COURSE_SLUG,
    sectorSlug: PHYSICS_SECTOR_SLUG,
    title: getStandardCourseTitle(PHYSICS_COURSE_SLUG),
    description:
      "Build rigorous intuition across mechanics, matter, waves, gases, thermodynamics, electromagnetism, optics, modern physics, electronics, and astrophysics with 21 interactive visual labs.",
    href: `/courses/${PHYSICS_COURSE_SLUG}`,
    tags: ["Mechanics & Waves", "Thermo & EM", "Optics & Quantum", "Astrophysics"],
    classesLabel: "2 Phases · 84 Sub-Modules",
    modulesCount: 21,
    labsCount: 21,
    examsLabel: "4-Tier Assessments · Verifiable Credential",
    hasCertificate: true,
    ctaLabel: "View Program",
  },
  {
    slug: AI_COURSE_SLUG,
    sectorSlug: AI_SECTOR_SLUG,
    title: getStandardCourseTitle(AI_COURSE_SLUG),
    description:
      "Study intelligent agents, search, planning, metaheuristics, CSPs, game theory, logic, Bayesian networks, HMMs, neural networks, CNNs, Transformers, and explainable AI with 72 interactive simulations.",
    href: `/courses/${AI_COURSE_SLUG}`,
    tags: ["Search & Planning", "Game Theory & Logic", "Bayes & HMMs", "Deep Vision & XAI"],
    classesLabel: "6 Phases · 72 Sub-Modules",
    modulesCount: 18,
    labsCount: 18,
    examsLabel: "3-Tier Assessments · Verifiable Credential",
    hasCertificate: true,
    ctaLabel: "View Program",
  },
];

const instructionPillars = [
  {
    step: "01",
    title: "Structured Theory",
    description:
      "Ordered textbook modules written in clear prose, pairing everyday analogies with formal notation, reference tables, and practitioner notes.",
    icon: BookOpen,
  },
  {
    step: "02",
    title: "Animated Architecture",
    description:
      "Step-by-step interactive diagrams illustrating packet encapsulation, TLS 1.3 handshakes, Kerberos flows, critical paths, and UML interactions.",
    icon: PlayCircle,
  },
  {
    step: "03",
    title: "Applied Labs",
    description:
      "Hands-on exercises spanning subnet planning, simulated CLI diagnostics, incident analysis, and server-verified technical challenges.",
    icon: Terminal,
  },
  {
    step: "04",
    title: "Proctored Credentials",
    description:
      "Gated assessments unlock only after 80% module progress, sequential exams, and course evaluation—issuing publicly verifiable certificates.",
    icon: Award,
  },
];

const futureDisciplines = [
  {
    title: "Physics",
    description: "Mechanics, energy, waves, and electromagnetism structured cleanly.",
    icon: Atom,
  },
  {
    title: "Mechanics",
    description: "Forces, equilibrium, structures, and machine behavior under load.",
    icon: Cog,
  },
  {
    title: "Chemistry",
    description: "Atomic structure, bonding, stoichiometry, and reaction principles.",
    icon: FlaskConical,
  },
  {
    title: "Biology",
    description: "Cell systems, genetics, and physiological mechanisms in sequence.",
    icon: Dna,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Balanced 2-Column Institutional Hero */}
      <section className="border-b border-[#E2E8F0] bg-[#FAF9F6]">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                OrionCampus Academic Platform
              </p>
              <h1 className="mt-5 font-serif text-4xl leading-[1.1] font-semibold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.3rem]">
                Rigorous Technical Education, Built for Lasting Fluency.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
                Each discipline is organized into one coherent curriculum
                combining formal reading, animated system architectures, applied
                laboratories, and gated assessments that award verifiable
                credentials.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <HeroPrimaryCta />
                <Link
                  href="/topics"
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-6 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#F8FAFC]"
                >
                  <Search
                    className="h-4 w-4 text-[#1B3B8C]"
                    aria-hidden="true"
                  />
                  <span>Browse Topic Library</span>
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[#15803D]"
                    aria-hidden="true"
                  />
                  Module 1 open to preview
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[#15803D]"
                    aria-hidden="true"
                  />
                  Synced across web and Android
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[#15803D]"
                    aria-hidden="true"
                  />
                  Public credential verification
                </span>
              </div>
            </div>

            {/* Right Column: Live Curriculum Index Card */}
            <div className="lg:col-span-5">
              <Suspense
                fallback={
                  <CurriculumIndexCardContent courses={DEFAULT_INDEX_COURSES} />
                }
              >
                <LiveCurriculumIndexCard />
              </Suspense>
            </div>
          </div>

          {/* Institutional Metrics Strip */}
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#E2E8F0] sm:grid-cols-3 lg:grid-cols-5">
            {platformMetrics.map((metric) => (
              <div
                key={metric.label}
                className="flex flex-col justify-center bg-[#FFFFFF] px-5 py-4 sm:py-5"
              >
                <p className="font-serif text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums sm:text-[1.75rem]">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#475569]">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Programs Showcase */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              Academic Programs
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Three core engineering disciplines
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
              Every program follows one ordered syllabus, pairing conceptual
              depth with applied labs and sequential assessments.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
          >
            <span>View program catalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {academicPrograms.map((course) => (
            <CourseCard key={course.slug} {...course} />
          ))}
        </div>
      </section>

      {/* Four Pillars of Instruction */}
      <section className="border-y border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              Instructional Method
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Four Pillars of Instruction
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
              Each phase guides learners from clear theory to visual intuition,
              deliberate practice, and verified assessment.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {instructionPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.step}
                  className="flex flex-col rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#64748B]">
                      {pillar.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-lg font-semibold text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Topic Library & Interview Preparation Preview Band */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#1B3B8C] uppercase">
                  60+ Reference Entries
                </span>
              </div>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Searchable Topic Library
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                Consult concise technical entries across Computer Networking,
                Cybersecurity, and Information System Analysis and Design, each
                linked back to its source lesson.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Subnetting", "TLS 1.3", "OWASP Top 10", "CPM / PERT", "EVM"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[11px] text-[#334155]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
            <div className="mt-6 border-t border-[#E2E8F0] pt-5">
              <Link
                href="/topics"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                <span>Open Topic Library</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#B45309] uppercase">
                  110 Technical Questions
                </span>
              </div>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Career &amp; Interview Preparation
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                Rehearse role-specific questions across 11 professional tracks
                with structured model answers, discussion points, and timed
                practice sessions.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["NOC Engineer", "SOC Analyst", "Pentester", "Systems Analyst"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[11px] text-[#334155]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
            <div className="mt-6 border-t border-[#E2E8F0] pt-5">
              <Link
                href="/interview-prep"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                <span>Open Interview Preparation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        {/* Future Academic Sectors */}
        <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              Planned Academic Sectors
            </h3>
            <span className="text-xs text-[#64748B]">
              Scheduled additions sharing the same assessment framework
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {futureDisciplines.map((discipline) => {
              const Icon = discipline.icon;
              return (
                <div
                  key={discipline.title}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4"
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className="h-4 w-4 text-[#1B3B8C]"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-medium text-[#64748B]">
                      Planned
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                    {discipline.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {discipline.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Call to Action */}
      <section className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-[#CBD5E1] bg-[#FAF9F6] p-8 sm:p-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                Begin with Module 1 as an open preview.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base">
                Read the opening module of any discipline without an account,
                then register to enroll, track progress across 112 modules, and
                earn verifiable credentials.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                <span>Create Free Account</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/labs"
                className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
              >
                Explore Applied Labs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
