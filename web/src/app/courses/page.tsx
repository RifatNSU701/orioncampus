import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Clock,
  Cog,
  Dna,
  FlaskConical,
  Layers,
  Network,
  Shield,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse OrionCampus flagship Zero-to-Advanced courses across Networking, Cybersecurity, Systems Analysis & Design, and upcoming disciplines.",
};

interface CourseProgressCard {
  slug: string;
  sectorSlug: string;
  title: string;
  description: string;
  metaLabel: string;
  href: string;
  tags: string[];
  lessonsCompleted: number;
  lessonsTotal: number;
}

const upcomingSectors = [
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

function CoursesLoading() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Academic Catalog
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading courses...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Fetching published tracks and your saved progress.
        </p>
      </div>
    </section>
  );
}

async function CoursesCatalogContent() {
  let isSignedIn = false;
  const lessonCountsByCourseSlug = new Map<
    string,
    { completed: number; total: number }
  >();

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isSignedIn = Boolean(user);

      const [coursesRes, modulesRes, lessonsRes, progressRes] = await Promise.all(
        [
          supabase
            .from("courses")
            .select("id, slug")
            .eq("is_published", true),
          supabase.from("modules").select("id, course_id"),
          supabase.from("lessons").select("id, module_id"),
          user
            ? supabase
                .from("user_lesson_progress")
                .select("lesson_id")
                .eq("user_id", user.id)
            : Promise.resolve({ data: [], error: null }),
        ]
      );

      const completedSet = new Set(
        (progressRes.data ?? []).map((row) => row.lesson_id)
      );
      const courseIdToSlug = new Map(
        (coursesRes.data ?? []).map((c) => [c.id, c.slug])
      );
      const moduleToCourseSlug = new Map<string, string>();
      for (const mod of modulesRes.data ?? []) {
        const slug = courseIdToSlug.get(mod.course_id);
        if (slug) moduleToCourseSlug.set(mod.id, slug);
      }

      for (const lesson of lessonsRes.data ?? []) {
        const slug = moduleToCourseSlug.get(lesson.module_id);
        if (!slug) continue;
        const curr = lessonCountsByCourseSlug.get(slug) ?? {
          completed: 0,
          total: 0,
        };
        curr.total += 1;
        if (completedSet.has(lesson.id)) curr.completed += 1;
        lessonCountsByCourseSlug.set(slug, curr);
      }
    } catch {
      // Render catalog defaults cleanly if live stats are unavailable.
    }
  }

  const netCounts = lessonCountsByCourseSlug.get(NETWORKING_COURSE_SLUG) ?? {
    completed: 0,
    total: 23,
  };
  const cyberCounts = lessonCountsByCourseSlug.get(
    CYBERSECURITY_COURSE_SLUG
  ) ?? { completed: 0, total: 64 };

  const isadCounts = lessonCountsByCourseSlug.get(ISAD_COURSE_SLUG) ?? {
    completed: 0,
    total: 25,
  };

  const activeCourses: CourseProgressCard[] = [
    {
      slug: NETWORKING_COURSE_SLUG,
      sectorSlug: "networking",
      title: "Complete Networking Mastery: Zero to Advanced",
      description:
        "Learn how devices connect, address each other, route traffic across enterprise and ISP networks, and transition cleanly to cloud VPC/VNet design.",
      metaLabel: "8 Phases · 23 Modules · 1 Final Exam",
      href: "/course",
      tags: ["IPv4 & Subnetting", "OSPF & VLANs", "MikroTik ISP", "Cloud VPC"],
      lessonsCompleted: netCounts.completed,
      lessonsTotal: netCounts.total,
    },
    {
      slug: CYBERSECURITY_COURSE_SLUG,
      sectorSlug: "cybersecurity",
      title: "Complete Cybersecurity Mastery: Zero to Advanced",
      description:
        "A structured 4-Class, 16-Phase, 64-Module progression from Jr. Security Analyst through Bug Bounty, SOC/DFIR, Pentesting, Cloud, Binary Analysis, and AI Security.",
      metaLabel: "4 Classes · 16 Phases · 64 Modules · 5 Exams",
      href: "/course?track=cybersecurity",
      tags: ["SOC & DFIR", "Web Security", "Active Directory", "AI Security"],
      lessonsCompleted: cyberCounts.completed,
      lessonsTotal: cyberCounts.total,
    },
    {
      slug: ISAD_COURSE_SLUG,
      sectorSlug: ISAD_SECTOR_SLUG,
      title: "Complete Information System Analysis & Design: Zero to Advanced",
      description:
        "A structured 2-Class, 8-Phase, 25-Module roadmap covering SDLC, feasibility, CPM/PERT scheduling, requirements engineering, UML modeling, balanced DFDs, EVM, and risk.",
      metaLabel: "2 Classes · 8 Phases · 25 Modules · 3 Exams",
      href: `/course?track=${ISAD_SECTOR_SLUG}`,
      tags: ["CPM / PERT", "SRS & Use Cases", "UML & DFD", "EVM & Risk"],
      lessonsCompleted: isadCounts.completed,
      lessonsTotal: isadCounts.total,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Academic Sectors &amp; Flagship Courses
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Choose your learning path
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          One focused Zero-to-Advanced flagship course per discipline. Complete
          modules step by step, unlock gated Class and Course exams at 80%
          mastery, and earn a verifiable certificate on Course Final Exams.
        </p>
      </header>

      {/* Active Flagship Courses */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {activeCourses.map((course) => {
          const pct =
            course.lessonsTotal > 0
              ? Math.round(
                  (course.lessonsCompleted / course.lessonsTotal) * 100
                )
              : 0;
          const Icon =
            course.sectorSlug === "cybersecurity"
              ? Shield
              : course.sectorSlug === ISAD_SECTOR_SLUG
                ? Layers
                : Network;

          return (
            <article
              key={course.slug}
              className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-0.5 text-xs font-medium text-[#15803D]">
                    Active
                  </span>
                </div>

                <h2 className="mt-5 font-serif text-2xl font-semibold text-[#0F172A]">
                  {course.title}
                </h2>
                <p className="mt-1.5 font-mono text-[11px] font-medium text-[#1B3B8C] uppercase">
                  {course.metaLabel}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {course.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] text-[#334155]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 border-t border-[#E2E8F0] pt-5">
                {isSignedIn && course.lessonsTotal > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs font-medium text-[#475569] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen
                          className="h-3.5 w-3.5 text-[#1B3B8C]"
                          aria-hidden="true"
                        />
                        {course.lessonsCompleted} of {course.lessonsTotal}{" "}
                        lessons completed
                      </span>
                      <span className="font-mono text-[#0F172A]">{pct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={course.href}
                    className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                  >
                    <span>
                      {isSignedIn && course.lessonsCompleted > 0
                        ? "Continue Course"
                        : "Open Course"}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <Link
                    href={`/exam?track=${encodeURIComponent(course.sectorSlug)}`}
                    className="text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                  >
                    View exam requirements
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Upcoming Sectors */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Upcoming Academic Sectors
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Future disciplines will follow the exact same gated class and
              course exam model.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-xs font-medium text-[#B45309]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Planned Roadmap
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {upcomingSectors.map((sector) => {
            const Icon = sector.icon;
            return (
              <div
                key={sector.title}
                className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className="h-4 w-4 text-[#1B3B8C]"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Coming Soon
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                  {sector.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {sector.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<CoursesLoading />}>
      <CoursesCatalogContent />
    </Suspense>
  );
}
