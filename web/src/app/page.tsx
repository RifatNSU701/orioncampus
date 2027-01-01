import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  Cog,
  Dna,
  FlaskConical,
  Layers,
  Network,
  Search,
  Shield,
  Terminal,
} from "lucide-react";

const curriculumPreview = [
  {
    step: "01",
    title: "Foundations & Connections",
    detail: "How cables, switches, and home routers link everyday devices.",
    tag: "LAN · Switch · Wi-Fi",
  },
  {
    step: "02",
    title: "Addresses & Subnetting",
    detail: "How devices receive addresses and divide networks cleanly.",
    tag: "192.168.1.0/24",
  },
  {
    step: "03",
    title: "Routing & Core Services",
    detail: "How web requests find the right server and come back intact.",
    tag: "DNS · HTTP · TCP",
  },
  {
    step: "04",
    title: "Troubleshooting & Practice",
    detail: "Simple step-by-step checks to find and fix broken connections.",
    tag: "ping · traceroute",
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

const learningPillars = [
  {
    title: "One Complete Course",
    description:
      "Follow a single carefully ordered path from your very first lesson to job-ready skills. No scattered videos or guesswork about what to study next.",
    icon: Layers,
    detail: "Structured modules with clear checkpoints",
  },
  {
    title: "Interactive Simulators & Labs",
    description:
      "Learn by doing inside guided practice tools. Split networks, trace how data moves between devices, and practice real command-line steps safely.",
    icon: Terminal,
    detail: "Subnetting, packet flows, and terminal practice",
  },
  {
    title: "Instant Topic Library",
    description:
      "Forget a term while studying or preparing for an interview? Search any concept anytime to read a short, plain-English guide linked to its full lesson.",
    icon: Search,
    detail: "Quick answers whenever you need them",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E2E8F0] bg-[#FAF9F6]">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              OrionCampus Academic Platform
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.12] font-semibold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.35rem]">
              Master Networking from Zero to Advanced&mdash;One Clear Path.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Built for students and job seekers who want real understanding
              without confusing jargon or scattered playlists. Study one
              complete course, practice with hands-on labs, and look up any idea
              in seconds.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/course"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                <span>Start Networking</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/course?track=cybersecurity"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#1B3B8C]/35 bg-[#FFFFFF] px-6 py-3 text-sm font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Explore Cybersecurity</span>
              </Link>
              <Link
                href="/topics"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
              >
                <BookOpen className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                <span>Topic Library</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                Zero prior experience needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                Plain-English explanations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                Built-in lab practice
              </span>
            </div>
          </div>

          {/* Structured Curriculum Overview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Flagship Course Roadmap
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#0F172A]">
                    Networking: Zero to Advanced
                  </h2>
                </div>
                <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                  Active
                </span>
              </div>

              <ol className="mt-5 space-y-4">
                {curriculumPreview.map((item) => (
                  <li
                    key={item.step}
                    className="flex items-start gap-3.5 border-b border-[#F1F5F9] pb-4 last:border-b-0 last:pb-0"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#FAF9F6] font-mono text-[11px] font-medium text-[#1B3B8C]">
                      {item.step}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                        {item.detail}
                      </p>
                      <p className="mt-1.5 inline-block rounded bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] text-[#334155]">
                        {item.tag}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Sectors Grid */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            Academic Sectors
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            One flagship course per discipline
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            We focus on depth and clarity instead of dozens of overlapping
            classes. Networking, Cybersecurity, and Systems Analysis &amp;
            Design are active now, with core sciences planned on the same
            simple structure.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Networking - Active */}
          <article className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                  <Network className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-0.5 text-xs font-medium text-[#15803D]">
                  Active
                </span>
              </div>

              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Networking
              </h3>
              <p className="mt-1 text-xs font-medium tracking-wide text-[#1B3B8C] uppercase">
                1 Flagship Course &middot; 23 Modules
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Understand how devices connect, get addresses, share data across
                the internet, and recover when something goes wrong. Includes
                plain-English lessons, interactive practice labs, and a quick
                reference library.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {["IPv4", "Subnetting", "Routing", "DNS", "Troubleshooting"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] text-[#334155]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="mt-7 border-t border-[#E2E8F0] pt-5">
              <Link
                href="/course"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                <span>Open Networking Course</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Cybersecurity - Active */}
          <article className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                  <Shield className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-0.5 text-xs font-medium text-[#15803D]">
                  Active
                </span>
              </div>

              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Cybersecurity
              </h3>
              <p className="mt-1 text-xs font-medium tracking-wide text-[#1B3B8C] uppercase">
                4 Classes &middot; 64 Modules
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Progress from Jr. Security Analyst fundamentals through Bug
                Bounty, SOC/DFIR, Penetration Testing, Active Directory, Cloud
                Security, Binary Analysis, and AI Security Architecture.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {["SOC & DFIR", "Web Security", "Active Directory", "Cloud", "AI Security"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] text-[#334155]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="mt-7 border-t border-[#E2E8F0] pt-5">
              <Link
                href="/course?track=cybersecurity"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                <span>Open Cybersecurity Course</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Systems Analysis & Design - Active */}
          <article className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-0.5 text-xs font-medium text-[#15803D]">
                  Active
                </span>
              </div>

              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                Systems Analysis &amp; Design
              </h3>
              <p className="mt-1 text-xs font-medium tracking-wide text-[#1B3B8C] uppercase">
                2 Classes &middot; 25 Modules
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Turn real business needs into clear, buildable software plans
                covering SDLC, feasibility, CPM/PERT scheduling, requirements,
                UML modeling, balanced DFDs, EVM tracking, and risk governance.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {["SDLC & SRS", "CPM / PERT", "UML Suite", "DFD", "EVM & Risk"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] text-[#334155]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="mt-7 border-t border-[#E2E8F0] pt-5">
              <Link
                href="/course?track=systems-analysis-design"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                <span>Open ISAD Course</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        {/* Future Disciplines Strip */}
        <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              Future Sciences Roadmap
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

      {/* How You Learn */}
      <section className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              How You Learn
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Clear structure, real practice, fast answers
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#475569]">
              Every part of OrionCampus works together so you spend your time
              learning skills, not organizing notes across ten websites.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {learningPillars.map((pillar) => {
              const Icon = pillar.icon;

              return (
                <article
                  key={pillar.title}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-6"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#1B3B8C]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-serif text-xl font-semibold text-[#0F172A]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {pillar.description}
                    </p>
                  </div>
                  <p className="mt-6 border-t border-[#E2E8F0] pt-4 text-xs font-medium text-[#334155]">
                    {pillar.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Call to Action */}
      <section className="border-t border-[#E2E8F0] bg-[#FAF9F6]">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-8 sm:p-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                Ready to build a strong Networking foundation?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base">
                Create your account to prepare for saved lesson progress, lab
                scores, and reading history across web and Android.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/labs"
                className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
              >
                View Practice Labs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
