import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Clock,
  Cog,
  Dna,
  FlaskConical,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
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

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse OrionCampus flagship courses across Computer Networking, Cybersecurity, Information System Analysis and Design, Elementary Physics, Artificial Intelligence, and upcoming disciplines.",
};

const upcomingSectors = [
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
  const labCountsByCourseSlug = new Map<string, number>();

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isSignedIn = Boolean(user);

      const [coursesRes, modulesRes, lessonsRes, labsRes, progressRes] =
        await Promise.all([
          supabase.from("courses").select("id, slug").eq("is_published", true),
          supabase.from("modules").select("id, course_id"),
          supabase.from("lessons").select("id, module_id"),
          supabase.from("labs_public").select("id, module_id"),
          user
            ? supabase
                .from("user_lesson_progress")
                .select("lesson_id")
                .eq("user_id", user.id)
            : Promise.resolve({ data: [], error: null }),
        ]);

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

      if (!labsRes.error) {
        for (const lab of labsRes.data ?? []) {
          const slug = moduleToCourseSlug.get(lab.module_id);
          if (!slug) continue;
          labCountsByCourseSlug.set(
            slug,
            (labCountsByCourseSlug.get(slug) ?? 0) + 1
          );
        }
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
  const physicsCounts = lessonCountsByCourseSlug.get(PHYSICS_COURSE_SLUG) ?? {
    completed: 0,
    total: 21,
  };
  const aiCounts = lessonCountsByCourseSlug.get(AI_COURSE_SLUG) ?? {
    completed: 0,
    total: 18,
  };

  const activeCourses: CourseCardProps[] = [
    {
      slug: NETWORKING_COURSE_SLUG,
      sectorSlug: "networking",
      title: getStandardCourseTitle(NETWORKING_COURSE_SLUG),
      description:
        "Learn how devices connect, address each other, route traffic across enterprise and ISP networks, and design cloud VPC/VNet topologies.",
      href: `/courses/${NETWORKING_COURSE_SLUG}`,
      tags: ["IPv4 & Subnetting", "OSPF & VLANs", "MikroTik ISP", "Cloud VPC"],
      classesLabel: "8 Phases",
      modulesCount: netCounts.total,
      labsCount: labCountsByCourseSlug.get(NETWORKING_COURSE_SLUG) ?? 23,
      examsLabel: "1 Final Assessment · Verifiable Credential",
      hasCertificate: true,
      lessonsCompleted: netCounts.completed,
      lessonsTotal: netCounts.total,
      showProgress: isSignedIn,
      secondaryHref: "/exam?track=networking",
      secondaryLabel: "Exam requirements",
    },
    {
      slug: CYBERSECURITY_COURSE_SLUG,
      sectorSlug: "cybersecurity",
      title: getStandardCourseTitle(CYBERSECURITY_COURSE_SLUG),
      description:
        "Progress across 4 Classes from Jr. Security Analyst through Bug Bounty, SOC/DFIR, Pentesting, Cloud Security, Binary Analysis, and AI Defense.",
      href: `/courses/${CYBERSECURITY_COURSE_SLUG}`,
      tags: ["SOC & DFIR", "Web Security", "Active Directory", "AI Security"],
      classesLabel: "4 Classes · 16 Phases",
      modulesCount: cyberCounts.total,
      labsCount: labCountsByCourseSlug.get(CYBERSECURITY_COURSE_SLUG) ?? 64,
      examsLabel: "4 Class + 1 Final Assessment · Verifiable Credential",
      hasCertificate: true,
      lessonsCompleted: cyberCounts.completed,
      lessonsTotal: cyberCounts.total,
      showProgress: isSignedIn,
      secondaryHref: "/exam?track=cybersecurity",
      secondaryLabel: "Exam requirements",
    },
    {
      slug: ISAD_COURSE_SLUG,
      sectorSlug: ISAD_SECTOR_SLUG,
      title: getStandardCourseTitle(ISAD_COURSE_SLUG),
      description:
        "Study SDLC, feasibility analysis, CPM/PERT scheduling, requirements engineering, UML modeling, balanced DFDs, EVM forecasting, and risk.",
      href: `/courses/${ISAD_COURSE_SLUG}`,
      tags: ["CPM / PERT", "SRS & Use Cases", "UML & DFD", "EVM & Risk"],
      classesLabel: "2 Classes · 8 Phases",
      modulesCount: isadCounts.total,
      labsCount: labCountsByCourseSlug.get(ISAD_COURSE_SLUG) ?? 25,
      examsLabel: "2 Class + 1 Final Assessment · Verifiable Credential",
      hasCertificate: true,
      lessonsCompleted: isadCounts.completed,
      lessonsTotal: isadCounts.total,
      showProgress: isSignedIn,
      secondaryHref: `/exam?track=${encodeURIComponent(ISAD_SECTOR_SLUG)}`,
      secondaryLabel: "Exam requirements",
    },
    {
      slug: PHYSICS_COURSE_SLUG,
      sectorSlug: PHYSICS_SECTOR_SLUG,
      title: getStandardCourseTitle(PHYSICS_COURSE_SLUG),
      description:
        "Master 21 chapters and 84 structured sub-modules across mechanics, waves, gases, thermodynamics, electromagnetism, optics, modern physics, electronics, and astrophysics.",
      href: `/courses/${PHYSICS_COURSE_SLUG}`,
      tags: ["Mechanics & Waves", "Thermo & EM", "Optics & Quantum", "Astrophysics"],
      classesLabel: "2 Phases · 84 Sub-Modules",
      modulesCount: physicsCounts.total,
      labsCount: labCountsByCourseSlug.get(PHYSICS_COURSE_SLUG) ?? 21,
      examsLabel: "84 Sub-Module + 21 Quiz + 2 Phase + 1 Final · Credential",
      hasCertificate: true,
      lessonsCompleted: physicsCounts.completed,
      lessonsTotal: physicsCounts.total,
      showProgress: isSignedIn,
      secondaryHref: `/exam?track=${encodeURIComponent(PHYSICS_SECTOR_SLUG)}`,
      secondaryLabel: "Exam requirements",
    },
    {
      slug: AI_COURSE_SLUG,
      sectorSlug: AI_SECTOR_SLUG,
      title: getStandardCourseTitle(AI_COURSE_SLUG),
      description:
        "Explore 18 modules and 72 sub-modules covering intelligent agents, search, planning, metaheuristics, CSPs, game theory, logic, Bayes nets, HMMs, neural networks, CNNs, Transformers, and XAI.",
      href: `/courses/${AI_COURSE_SLUG}`,
      tags: ["Search & Planning", "Game Theory & Logic", "Bayes & HMMs", "Deep Vision & XAI"],
      classesLabel: "6 Phases · 72 Sub-Modules",
      modulesCount: aiCounts.total,
      labsCount: labCountsByCourseSlug.get(AI_COURSE_SLUG) ?? 18,
      examsLabel: "18 Module + 18 Lab + 1 Final · Credential",
      hasCertificate: true,
      lessonsCompleted: aiCounts.completed,
      lessonsTotal: aiCounts.total,
      showProgress: isSignedIn,
      secondaryHref: `/exam?track=${encodeURIComponent(AI_SECTOR_SLUG)}`,
      secondaryLabel: "Exam requirements",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Academic Catalog &amp; Flagship Tracks
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Choose your learning path
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          One structured curriculum per discipline. Preview Module 1 open on any
          track, then enroll to unlock all modules, applied labs, gated
          assessments, and verifiable credentials.
        </p>
      </header>

      {/* Active Flagship Courses */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {activeCourses.map((course) => (
          <CourseCard key={course.slug} {...course} />
        ))}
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
