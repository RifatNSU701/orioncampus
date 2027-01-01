import Link from "next/link";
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
  PlayCircle,
  Search,
  Terminal,
} from "lucide-react";
import {
  CYBERSECURITY_COURSE_SLUG,
  getStandardCourseTitle,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";
import { CourseCard, type CourseCardProps } from "@/components/CourseCard";
import { HeroPrimaryCta } from "@/components/HeroPrimaryCta";

const platformMetrics = [
  { value: "3", label: "Flagship Disciplines" },
  { value: "112", label: "Modules" },
  { value: "112", label: "Interactive Labs" },
  { value: "24", label: "Animated Diagrams" },
  { value: "Verifiable", label: "Certificates" },
];

const flagshipCourses: CourseCardProps[] = [
  {
    slug: NETWORKING_COURSE_SLUG,
    sectorSlug: "networking",
    title: getStandardCourseTitle(NETWORKING_COURSE_SLUG),
    description:
      "Learn how devices connect, address each other, route traffic across enterprise and ISP networks, and design cloud VPC/VNet topologies.",
    href: "/course",
    tags: ["IPv4 & Subnetting", "OSPF & VLANs", "MikroTik ISP", "Cloud VPC"],
    classesLabel: "8 Phases",
    modulesCount: 23,
    labsCount: 23,
    examsLabel: "1 Final Exam · Verifiable Certificate",
    hasCertificate: true,
    ctaLabel: "Explore Course",
  },
  {
    slug: CYBERSECURITY_COURSE_SLUG,
    sectorSlug: "cybersecurity",
    title: getStandardCourseTitle(CYBERSECURITY_COURSE_SLUG),
    description:
      "Progress across 4 Classes from Jr. Security Analyst through Bug Bounty, SOC/DFIR, Pentesting, Cloud Security, Binary Analysis, and AI Defense.",
    href: "/course?track=cybersecurity",
    tags: ["SOC & DFIR", "Web Security", "Active Directory", "AI Security"],
    classesLabel: "4 Classes · 16 Phases",
    modulesCount: 64,
    labsCount: 64,
    examsLabel: "4 Class Exams + 1 Final Exam · Verifiable Certificate",
    hasCertificate: true,
    ctaLabel: "Explore Course",
  },
  {
    slug: ISAD_COURSE_SLUG,
    sectorSlug: ISAD_SECTOR_SLUG,
    title: getStandardCourseTitle(ISAD_COURSE_SLUG),
    description:
      "Master SDLC, feasibility analysis, CPM/PERT scheduling, requirements engineering, UML modeling, balanced DFDs, EVM forecasting, and risk.",
    href: `/course?track=${ISAD_SECTOR_SLUG}`,
    tags: ["CPM / PERT", "SRS & Use Cases", "UML & DFD", "EVM & Risk"],
    classesLabel: "2 Classes · 8 Phases",
    modulesCount: 25,
    labsCount: 25,
    examsLabel: "2 Class Exams + 1 Final Exam · Verifiable Certificate",
    hasCertificate: true,
    ctaLabel: "Explore Course",
  },
];

const howItWorksPillars = [
  {
    step: "01",
    title: "Plain-English Lessons",
    description:
      "Every module breaks complex engineering ideas down with everyday analogies, structured tables, real command examples, and interview tips.",
    icon: BookOpen,
  },
  {
    step: "02",
    title: "Animated Visuals",
    description:
      "Step through 24 interactive diagrams showing packet headers, TLS 1.3 handshakes, Kerberos tickets, CPM critical paths, and UML flows.",
    icon: PlayCircle,
  },
  {
    step: "03",
    title: "Hands-On Labs & CTFs",
    description:
      "Practice inside safe browser simulators, subnetting drills, CLI terminals, scenario checks, and server-verified CTF challenges.",
    icon: Terminal,
  },
  {
    step: "04",
    title: "Gated Exams & Verifiable Certificates",
    description:
      "Reach 80% module mastery to unlock sequential Class and Course Final Exams, then earn a printable credential anyone can verify online.",
    icon: Award,
  },
];

const futureSciences = [
  {
    title: "Physics",
    description: "Motion, energy, waves, and electricity made clear.",
    icon: Atom,
  },
  {
    title: "Mechanics",
    description: "Forces, structures, and how everyday machines work.",
    icon: Cog,
  },
  {
    title: "Chemistry",
    description: "Atoms, bonding, and reactions in plain language.",
    icon: FlaskConical,
  },
  {
    title: "Biology",
    description: "Cells, genetics, and living systems step by step.",
    icon: Dna,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E2E8F0] bg-[#FAF9F6]">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-3 py-1 text-xs font-semibold tracking-[0.12em] text-[#1B3B8C] uppercase">
              OrionCampus Learning Institution
            </p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.1] font-semibold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.4rem]">
              Structured technical mastery, taught in plain English.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
              One complete, zero-to-advanced curriculum per discipline. Read
              clear textbook lessons, step through animated system diagrams,
              solve hands-on labs, and earn verifiable certificates backed by
              gated exams.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <HeroPrimaryCta />
              <Link
                href="/topics"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-6 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#F8FAFC]"
              >
                <Search className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
                <span>Browse Topic Library</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                Free Module 1 preview on every course
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                Synced across Web &amp; Android
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                Built for students and job seekers
              </span>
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

      {/* Flagship Courses Showcase (Coursera-Style Grid) */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              Flagship Courses
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Three complete disciplines, zero clutter
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
              Instead of scattered playlists, each sector delivers one ordered
              curriculum from fundamentals to senior-level architecture.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
          >
            <span>View full catalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {flagshipCourses.map((course) => (
            <CourseCard key={course.slug} {...course} />
          ))}
        </div>
      </section>

      {/* How OrionCampus Works (4-Pillar Learning System) */}
      <section className="border-y border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              How OrionCampus Works
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              A four-pillar learning system designed for retention
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
              Move smoothly from reading the theory to seeing it move, testing
              it hands-on, and proving your command under exam rules.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorksPillars.map((pillar) => {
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

      {/* Topic Library & Interview Prep Preview Band */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#1B3B8C] uppercase">
                  60+ Reference Guides
                </span>
              </div>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Searchable Topic Library
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                Look up any concept across Computer Networking, Cybersecurity,
                and Information System Analysis and Design in seconds—with
                concise summaries, clean examples, and links to full lessons.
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
                  110 Role-Based Q&amp;As
                </span>
              </div>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Career &amp; Interview Prep Hub
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                Practice real technical questions across 11 industry role tracks
                with plain-English model answers, talking points, Study Bank
                review, and Timed Mock Interview mode.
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
                <span>Start Interview Prep</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        {/* Future Sciences Strip */}
        <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              Future Academic Sectors
            </h3>
            <span className="text-xs text-[#64748B]">
              Planned expansion on the shared OrionCampus platform
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {futureSciences.map((discipline) => {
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
                Ready to begin with Module 1 free?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base">
                Preview the opening lesson of any discipline, then create a free
                account to unlock all 112 modules, interactive labs, saved
                progress, and verifiable certificates.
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
                Explore Practice Labs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
