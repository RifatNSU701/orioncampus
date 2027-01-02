import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  Layers,
  Library,
  Lock,
  MessageSquare,
  Network,
  RotateCcw,
  Shield,
  ShieldCheck,
  Unlock,
  UserCog,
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
import {
  getAllCourseExamsWithEligibility,
  type CourseExamsBundle,
} from "@/lib/exam-eligibility";
import {
  loadStudentCourseGradebooks,
  loadStudentRetakeRequests,
  type StudentCourseGradebookPayload,
} from "@/lib/assessment-queries";

export const metadata: Metadata = {
  title: "Student Dashboard",
  description:
    "Track your progress across Computer Networking, Cybersecurity, and Information System Analysis and Design, manage your profile, and access exams and certificates.",
};

interface ProfileSnapshot {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  occupation: string | null;
  institute: string | null;
  phoneNumber: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  createdAt: string | null;
}

interface RecentTopicRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  lastReadAt: string;
}

interface RecentLabActivity {
  labId: string;
  slug: string;
  title: string;
  courseTitle: string;
  moduleNumber: number;
  passed: boolean;
  score: number;
  lastAttemptedAt: string;
}

interface EarnedCertificate {
  courseSlug: string;
  courseTitle: string;
  scorePercent: number;
  certificateCode: string;
  issuedAt: string;
}

interface CourseProgressItem {
  slug: string;
  sectorSlug: string;
  title: string;
  courseHref: string;
  detailHref: string;
  examHref: string;
  enrollmentStatus: "none" | "enrolled" | "completed" | "dropped";
  modulesCompleted: number;
  modulesTotal: number;
  labsPassed: number;
  labsTotal: number;
  nextLessonHref: string;
  nextLessonLabel: string;
  examBundle: CourseExamsBundle | null;
  weightedGradebook: StudentCourseGradebookPayload | null;
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return "ST";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "Recently";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function getCourseIcon(slug: string) {
  if (slug === CYBERSECURITY_COURSE_SLUG) return Shield;
  if (slug === ISAD_COURSE_SLUG) return Layers;
  if (slug === PHYSICS_COURSE_SLUG) return Atom;
  if (slug === AI_COURSE_SLUG) return Brain;
  return Network;
}

function getCourseHref(slug: string): string {
  if (slug === CYBERSECURITY_COURSE_SLUG) return "/course?track=cybersecurity";
  if (slug === ISAD_COURSE_SLUG) return `/course?track=${ISAD_SECTOR_SLUG}`;
  if (slug === PHYSICS_COURSE_SLUG) return `/courses/${PHYSICS_COURSE_SLUG}`;
  if (slug === AI_COURSE_SLUG) return `/courses/${AI_COURSE_SLUG}`;
  return "/course";
}

function getExamTrackSlug(slug: string): string {
  if (slug === CYBERSECURITY_COURSE_SLUG) return "cybersecurity";
  if (slug === ISAD_COURSE_SLUG) return ISAD_SECTOR_SLUG;
  if (slug === PHYSICS_COURSE_SLUG) return PHYSICS_SECTOR_SLUG;
  if (slug === AI_COURSE_SLUG) return AI_SECTOR_SLUG;
  return "networking";
}

function DashboardLoading() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Student Home
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading your dashboard...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Gathering your courses, labs, exams, certificates, and recent topics.
        </p>
      </div>
    </section>
  );
}

async function DashboardContent() {
  if (!isSupabaseConfigured()) {
    redirect("/auth/login?next=/dashboard");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/dashboard");
  }

  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  const [
    profilePrimaryRes,
    coursesRes,
    modulesRes,
    lessonsRes,
    progressRes,
    labsRes,
    labAttemptsRes,
    topicReadsRes,
    examAttemptsRes,
    enrollmentsRes,
    examBundles,
    gradebookData,
    retakeRequestsData,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, email, avatar_url, occupation, institute, phone_number, date_of_birth, gender, created_at"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("courses")
      .select("id, slug, title, sectors(slug, display_order)")
      .eq("is_published", true),
    supabase
      .from("modules")
      .select("id, course_id, module_number, title")
      .order("module_number", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, module_id, slug, title, order_index")
      .order("order_index", { ascending: true }),
    supabase
      .from("user_lesson_progress")
      .select("lesson_id, completed_at")
      .eq("user_id", user.id),
    supabase
      .from("labs_public")
      .select("id, module_id, slug, title, lab_type"),
    supabase
      .from("user_lab_attempts")
      .select("lab_id, passed, score, attempts_count, last_attempted_at")
      .eq("user_id", user.id)
      .order("last_attempted_at", { ascending: false }),
    supabase
      .from("topic_reads")
      .select("last_read_at, topics(id, slug, title, summary)")
      .eq("user_id", user.id)
      .order("last_read_at", { ascending: false })
      .limit(5),
    supabase
      .from("exam_attempts")
      .select("id, course_slug, score_percent, passed, certificate_code, completed_at")
      .eq("user_id", user.id)
      .order("score_percent", { ascending: false })
      .order("completed_at", { ascending: false }),
    supabase
      .from("course_enrollments")
      .select("course_id, status")
      .eq("user_id", user.id),
    getAllCourseExamsWithEligibility(user.id),
    loadStudentCourseGradebooks(supabase, user.id),
    loadStudentRetakeRequests(supabase, user.id),
  ]);

  let profile: ProfileSnapshot = {
    fullName: metadataName || user.email?.split("@")[0] || "Student",
    email: user.email ?? "",
    avatarUrl: null,
    occupation: null,
    institute: null,
    phoneNumber: null,
    dateOfBirth: null,
    gender: null,
    createdAt: null,
  };

  if (!profilePrimaryRes.error && profilePrimaryRes.data) {
    profile = {
      fullName:
        profilePrimaryRes.data.full_name?.trim() ||
        metadataName ||
        user.email?.split("@")[0] ||
        "Student",
      email: user.email ?? profilePrimaryRes.data.email ?? "",
      avatarUrl: profilePrimaryRes.data.avatar_url?.trim() || null,
      occupation: profilePrimaryRes.data.occupation?.trim() || null,
      institute: profilePrimaryRes.data.institute?.trim() || null,
      phoneNumber: profilePrimaryRes.data.phone_number?.trim() || null,
      dateOfBirth: profilePrimaryRes.data.date_of_birth ?? null,
      gender: profilePrimaryRes.data.gender?.trim() || null,
      createdAt: profilePrimaryRes.data.created_at ?? null,
    };
  } else if (profilePrimaryRes.error) {
    // Graceful fallback if migration 018 has not been applied yet.
    const fallbackProfile = await supabase
      .from("profiles")
      .select("full_name, email, created_at")
      .eq("id", user.id)
      .maybeSingle();
    if (fallbackProfile.data) {
      profile.fullName =
        fallbackProfile.data.full_name?.trim() || profile.fullName;
      profile.email = user.email ?? fallbackProfile.data.email ?? profile.email;
      profile.createdAt = fallbackProfile.data.created_at ?? null;
    }
  }

  // Normalize courses in canonical display order across all 3 flagship tracks.
  const orderedCourseSlugs = [
    NETWORKING_COURSE_SLUG,
    CYBERSECURITY_COURSE_SLUG,
    ISAD_COURSE_SLUG,
  ];
  const rawCourses = (coursesRes.data ?? []).map((row) => {
    const rawSector = row.sectors as
      | { slug: string; display_order: number }
      | Array<{ slug: string; display_order: number }>
      | null;
    const sector = Array.isArray(rawSector) ? rawSector[0] : rawSector;
    return {
      id: row.id,
      slug: row.slug,
      title: getStandardCourseTitle(row.slug, row.title),
      sectorSlug: sector?.slug ?? getExamTrackSlug(row.slug),
      displayOrder: sector?.display_order ?? 99,
    };
  });
  rawCourses.sort((a, b) => {
    const ai = orderedCourseSlugs.indexOf(a.slug);
    const bi = orderedCourseSlugs.indexOf(b.slug);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.displayOrder - b.displayOrder;
  });

  const allModules = modulesRes.data ?? [];
  const allLessons = lessonsRes.data ?? [];
  const allLabs = labsRes.data ?? [];
  const completedLessonSet = new Set(
    (progressRes.data ?? []).map((r) => r.lesson_id)
  );
  const passedLabSet = new Set(
    (labAttemptsRes.data ?? []).filter((r) => r.passed).map((r) => r.lab_id)
  );

  const lessonsByModule = new Map<string, typeof allLessons>();
  for (const lesson of allLessons) {
    const list = lessonsByModule.get(lesson.module_id) ?? [];
    list.push(lesson);
    lessonsByModule.set(lesson.module_id, list);
  }

  const labsByModule = new Map<string, typeof allLabs>();
  for (const lab of allLabs) {
    const list = labsByModule.get(lab.module_id) ?? [];
    list.push(lab);
    labsByModule.set(lab.module_id, list);
  }

  const courseById = new Map(rawCourses.map((c) => [c.id, c]));
  const moduleById = new Map(allModules.map((m) => [m.id, m]));
  const labById = new Map(allLabs.map((l) => [l.id, l]));
  const bundleBySlug = new Map(examBundles.map((b) => [b.course.slug, b]));
  const gradebookByCourseId = new Map(
    gradebookData.courses.map((g) => [g.course.id, g])
  );
  const enrollmentByCourseId = new Map<
    string,
    "enrolled" | "completed" | "dropped"
  >();
  if (!enrollmentsRes.error && enrollmentsRes.data) {
    for (const row of enrollmentsRes.data) {
      if (
        row.status === "enrolled" ||
        row.status === "completed" ||
        row.status === "dropped"
      ) {
        enrollmentByCourseId.set(row.course_id, row.status);
      }
    }
  }

  const courseProgressList: CourseProgressItem[] = rawCourses.map((course) => {
    const courseModules = allModules
      .filter((m) => m.course_id === course.id)
      .sort((a, b) => a.module_number - b.module_number);

    let modulesCompleted = 0;
    let labsTotal = 0;
    let labsPassed = 0;
    let firstLessonSlug: string | null = null;
    let nextLesson: { slug: string; moduleNumber: number } | null = null;

    for (const mod of courseModules) {
      const modLessons = lessonsByModule.get(mod.id) ?? [];
      if (!firstLessonSlug && modLessons[0]) {
        firstLessonSlug = modLessons[0].slug;
      }
      const modComplete =
        modLessons.length > 0 &&
        modLessons.every((l) => completedLessonSet.has(l.id));
      if (modComplete) {
        modulesCompleted += 1;
      } else if (!nextLesson && modLessons[0]) {
        const uncompleted =
          modLessons.find((l) => !completedLessonSet.has(l.id)) ??
          modLessons[0];
        nextLesson = { slug: uncompleted.slug, moduleNumber: mod.module_number };
      }

      const modLabs = labsByModule.get(mod.id) ?? [];
      labsTotal += modLabs.length;
      labsPassed += modLabs.filter((l) => passedLabSet.has(l.id)).length;
    }

    const courseHref = getCourseHref(course.slug);
    let nextLessonHref = courseHref;
    let nextLessonLabel = "Open Course";
    if (nextLesson) {
      nextLessonHref = `/course/${nextLesson.slug}`;
      nextLessonLabel =
        modulesCompleted > 0
          ? `Continue M${String(nextLesson.moduleNumber).padStart(2, "0")}`
          : "Start Module 01";
    } else if (firstLessonSlug) {
      nextLessonHref = `/course/${firstLessonSlug}`;
      nextLessonLabel = "Review Course";
    }

    return {
      slug: course.slug,
      sectorSlug: course.sectorSlug,
      title: course.title,
      courseHref,
      detailHref: `/courses/${course.slug}`,
      examHref: `/exam?track=${encodeURIComponent(getExamTrackSlug(course.slug))}`,
      enrollmentStatus: enrollmentByCourseId.get(course.id) ?? "none",
      modulesCompleted,
      modulesTotal: courseModules.length,
      labsPassed,
      labsTotal,
      nextLessonHref,
      nextLessonLabel,
      examBundle: bundleBySlug.get(course.slug) ?? null,
      weightedGradebook: gradebookByCourseId.get(course.id) ?? null,
    };
  });

  // Aggregate 4 KPI totals across ALL flagship courses.
  const totalModulesCompleted = courseProgressList.reduce(
    (sum, c) => sum + c.modulesCompleted,
    0
  );
  const totalModulesCount = courseProgressList.reduce(
    (sum, c) => sum + c.modulesTotal,
    0
  );
  const totalLabsPassed = courseProgressList.reduce(
    (sum, c) => sum + c.labsPassed,
    0
  );
  const totalLabsCount = courseProgressList.reduce(
    (sum, c) => sum + c.labsTotal,
    0
  );
  const allExamStatuses = examBundles.flatMap((b) => b.exams);
  const examsPassedCount = allExamStatuses.filter((e) => e.passed).length;
  const totalExamsCount = allExamStatuses.length;

  // Deduplicate highest-scoring earned certificate per course (legacy + weighted assessments).
  const certByCourse = new Map<string, EarnedCertificate>();
  for (const row of examAttemptsRes.data ?? []) {
    if (!row.passed || !row.certificate_code) continue;
    if (!certByCourse.has(row.course_slug)) {
      certByCourse.set(row.course_slug, {
        courseSlug: row.course_slug,
        courseTitle: getStandardCourseTitle(row.course_slug),
        scorePercent: row.score_percent,
        certificateCode: row.certificate_code,
        issuedAt: row.completed_at,
      });
    }
  }
  for (const g of gradebookData.courses) {
    if (g.certificateCode && !certByCourse.has(g.course.slug)) {
      certByCourse.set(g.course.slug, {
        courseSlug: g.course.slug,
        courseTitle: g.course.title,
        scorePercent: g.gradebook.totalWeighted,
        certificateCode: g.certificateCode,
        issuedAt: "",
      });
    }
  }
  const earnedCertificates = Array.from(certByCourse.values());
  const retakeRequests = retakeRequestsData.requests;

  // Recently read topics.
  const recentTopics: RecentTopicRow[] = [];
  for (const row of topicReadsRes.data ?? []) {
    const rawTopic = row.topics as
      | { id: string; slug: string; title: string; summary: string }
      | Array<{ id: string; slug: string; title: string; summary: string }>
      | null;
    const topic = Array.isArray(rawTopic) ? rawTopic[0] : rawTopic;
    if (!topic) continue;
    recentTopics.push({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      summary: topic.summary,
      lastReadAt: row.last_read_at,
    });
  }

  // Recent lab activity across all courses.
  const recentLabs: RecentLabActivity[] = (labAttemptsRes.data ?? [])
    .slice(0, 5)
    .map((attempt) => {
      const lab = labById.get(attempt.lab_id);
      const mod = lab ? moduleById.get(lab.module_id) : undefined;
      const course = mod ? courseById.get(mod.course_id) : undefined;
      return {
        labId: attempt.lab_id,
        slug: lab?.slug ?? "",
        title: lab?.title ?? "Practice Lab",
        courseTitle: course?.title ?? "OrionCampus",
        moduleNumber: mod?.module_number ?? 0,
        passed: Boolean(attempt.passed),
        score: typeof attempt.score === "number" ? attempt.score : 0,
        lastAttemptedAt: attempt.last_attempted_at,
      };
    })
    .filter((item) => item.slug.length > 0);

  // Profile completeness indicator (6 optional/profile fields).
  const profileChecks = [
    Boolean(profile.avatarUrl),
    Boolean(profile.phoneNumber),
    Boolean(profile.dateOfBirth),
    Boolean(profile.gender),
    Boolean(profile.occupation),
    Boolean(profile.institute),
  ];
  const profileFilled = profileChecks.filter(Boolean).length;
  const profilePercent = Math.round(
    (profileFilled / profileChecks.length) * 100
  );

  // Overall primary quick-resume action.
  const firstInProgressCourse =
    courseProgressList.find(
      (c) => c.modulesCompleted > 0 && c.modulesCompleted < c.modulesTotal
    ) ??
    courseProgressList[0] ??
    null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Decorated Student Header Banner */}
      <section className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="h-1.5 w-full bg-[#1B3B8C]" />
        <div className="p-6 sm:p-8 lg:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="h-20 w-20 shrink-0 rounded-full border-2 border-[#CBD5E1] object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#DBEAFE] bg-[#EFF4FC] font-serif text-2xl font-semibold text-[#1B3B8C]">
                  {getInitials(profile.fullName)}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                  Student Dashboard
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
                  Welcome back, {profile.fullName}
                </h1>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                  {profile.occupation ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-3 py-1 font-medium text-[#1B3B8C]">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      {profile.occupation}
                    </span>
                  ) : null}

                  {profile.institute ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1 font-medium text-[#334155]">
                      <Building2 className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                      {profile.institute}
                    </span>
                  ) : null}

                  {!profile.occupation && !profile.institute && (
                    <Link
                      href="/profile"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 font-medium text-[#B45309] hover:bg-[#FEF3C7]"
                    >
                      Add your occupation &amp; institute
                    </Link>
                  )}

                  {profile.createdAt && (
                    <span
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[#64748B]"
                      suppressHydrationWarning
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Member since {formatShortDate(profile.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#1B3B8C]/50 hover:bg-[#FAF9F6]"
              >
                <UserCog
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <span>Edit Profile</span>
              </Link>

              {firstInProgressCourse && (
                <Link
                  href={firstInProgressCourse.nextLessonHref}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                >
                  <span>{firstInProgressCourse.nextLessonLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          {/* 4 KPI Summary Blocks */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Modules Completed</span>
                <BookOpen
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums sm:text-3xl">
                {totalModulesCompleted}{" "}
                <span className="text-base font-normal text-[#64748B]">
                  / {totalModulesCount}
                </span>
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Labs Solved</span>
                <FlaskConical
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums sm:text-3xl">
                {totalLabsPassed}{" "}
                <span className="text-base font-normal text-[#64748B]">
                  / {totalLabsCount}
                </span>
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Exams Passed</span>
                <ShieldCheck
                  className={`h-4 w-4 ${
                    examsPassedCount > 0 ? "text-[#15803D]" : "text-[#1B3B8C]"
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums sm:text-3xl">
                {examsPassedCount}{" "}
                <span className="text-base font-normal text-[#64748B]">
                  / {totalExamsCount}
                </span>
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Certificates Earned</span>
                <Award
                  className={`h-4 w-4 ${
                    earnedCertificates.length > 0
                      ? "text-[#15803D]"
                      : "text-[#B45309]"
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums sm:text-3xl">
                {earnedCertificates.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Course Progress Across All 3 Flagship Courses */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              Course Progress &amp; Exam Status
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Live module completion, hands-on labs, and exam unlock standing
              for every flagship discipline.
            </p>
          </div>
          <Link
            href="/courses"
            className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
          >
            Open course catalog
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {courseProgressList.map((course) => {
            const Icon = getCourseIcon(course.slug);
            const pct =
              course.modulesTotal > 0
                ? Math.round(
                    (course.modulesCompleted / course.modulesTotal) * 100
                  )
                : 0;
            const courseExams = course.examBundle?.exams ?? [];
            const passedExams = courseExams.filter((e) => e.passed).length;
            const nextUnlockedExam =
              courseExams.find((e) => e.unlocked && !e.passed) ?? null;
            const nextLockedExam =
              courseExams.find((e) => !e.unlocked && !e.passed) ?? null;
            const allExamsPassed =
              courseExams.length > 0 && passedExams === courseExams.length;

            return (
              <article
                key={course.slug}
                className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          pct >= 100
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : course.modulesCompleted > 0
                              ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                              : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B]"
                        }`}
                      >
                        {pct >= 100
                          ? "Completed"
                          : course.modulesCompleted > 0
                            ? "In Progress"
                            : "Not Started"}
                      </span>
                      {(course.enrollmentStatus === "enrolled" ||
                        course.enrollmentStatus === "completed") && (
                        <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-semibold text-[#15803D] uppercase">
                          Enrolled
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-4 font-serif text-xl font-semibold text-[#0F172A]">
                    <Link
                      href={course.detailHref}
                      className="transition-colors hover:text-[#1B3B8C]"
                    >
                      {course.title}
                    </Link>
                  </h3>

                  {/* Module Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-medium text-[#475569] tabular-nums">
                      <span>
                        {course.modulesCompleted} / {course.modulesTotal}{" "}
                        modules
                      </span>
                      <span className="font-mono text-[#0F172A]">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#64748B] tabular-nums">
                      Labs solved: {course.labsPassed} / {course.labsTotal}
                    </p>
                  </div>

                  {/* Live Weighted Grade Breakdown (Enrolled Courses) */}
                  {(course.enrollmentStatus === "enrolled" ||
                    course.enrollmentStatus === "completed") &&
                    course.weightedGradebook?.schemaReady && (
                      <div className="mt-4 rounded-lg border border-[#DBEAFE] bg-[#FAF9F6] p-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0F172A]">
                            Weighted Grade
                          </span>
                          <span
                            className={`font-mono font-semibold tabular-nums ${
                              course.weightedGradebook.gradebook.passedCourse
                                ? "text-[#15803D]"
                                : "text-[#1B3B8C]"
                            }`}
                          >
                            {course.weightedGradebook.gradebook.totalWeighted.toFixed(
                              1
                            )}
                            % / 100%
                          </span>
                        </div>
                        <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className={`h-full rounded-full ${
                              course.weightedGradebook.gradebook.passedCourse
                                ? "bg-[#15803D]"
                                : "bg-[#1B3B8C]"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  0,
                                  course.weightedGradebook.gradebook
                                    .totalWeighted
                                )
                              )}%`,
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]"
                            style={{ left: "70%" }}
                          />
                        </div>
                        <p className="mt-2 font-mono text-[10px] text-[#475569] tabular-nums">
                          {course.weightedGradebook.gradebook.gradingModel ===
                          "physics_four_tier" ? (
                            <>
                              Sub-Modules{" "}
                              {course.weightedGradebook.gradebook.subModuleWeighted.toFixed(
                                1
                              )}
                              %/15% &middot; Quizzes{" "}
                              {course.weightedGradebook.gradebook.quizWeighted.toFixed(
                                1
                              )}
                              %/20% &middot; Phases{" "}
                              {course.weightedGradebook.gradebook.phaseWeighted.toFixed(
                                1
                              )}
                              %/30% &middot; Final{" "}
                              {course.weightedGradebook.gradebook.finalWeighted.toFixed(
                                1
                              )}
                              %/35%
                            </>
                          ) : (
                            <>
                              Modules{" "}
                              {course.weightedGradebook.gradebook.moduleWeighted.toFixed(
                                1
                              )}
                              %/45% &middot; Labs{" "}
                              {course.weightedGradebook.gradebook.labWeighted.toFixed(
                                1
                              )}
                              %/20% &middot; Final{" "}
                              {course.weightedGradebook.gradebook.finalWeighted.toFixed(
                                1
                              )}
                              %/35%
                            </>
                          )}
                        </p>
                      </div>
                    )}

                  {/* Live Exam Unlock Status */}
                  <div
                    className={`mt-4 rounded-lg border p-3 text-xs ${
                      allExamsPassed
                        ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                        : nextUnlockedExam
                          ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1E3A8A]"
                          : "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      {allExamsPassed ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
                          aria-hidden="true"
                        />
                      ) : nextUnlockedExam ? (
                        <Unlock
                          className="h-3.5 w-3.5 shrink-0 text-[#1B3B8C]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="h-3.5 w-3.5 shrink-0 text-[#64748B]"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {allExamsPassed
                          ? `All ${courseExams.length} exam(s) passed`
                          : nextUnlockedExam
                            ? "Exam Unlocked"
                            : "Exam Locked"}
                      </span>
                    </div>

                    <p className="mt-1 leading-relaxed">
                      {allExamsPassed
                        ? "Course Final credential requirements complete."
                        : nextUnlockedExam
                          ? `${nextUnlockedExam.exam.title} is ready to take.`
                          : nextLockedExam
                            ? `${nextLockedExam.exam.title}: ${nextLockedExam.modulesCompleted}/${nextLockedExam.modulesRequired} required modules done.`
                            : "View exam requirements in the Exam Center."}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={course.nextLessonHref}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                    >
                      <span>{course.nextLessonLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    {(course.enrollmentStatus === "enrolled" ||
                      course.enrollmentStatus === "completed") && (
                      <Link
                        href={`/messages?course=${encodeURIComponent(course.slug)}`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC] hover:text-[#1B3B8C]"
                      >
                        <MessageSquare
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>Open Course Room</span>
                      </Link>
                    )}
                  </div>

                  <Link
                    href={
                      nextUnlockedExam
                        ? `/exam?exam=${encodeURIComponent(nextUnlockedExam.exam.slug)}`
                        : course.examHref
                    }
                    className="text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                  >
                    {nextUnlockedExam ? "Take exam" : "Exam status"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Retake Requests Section */}
      {retakeRequests.length > 0 && (
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-2.5">
              <RotateCcw
                className="h-5 w-5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Extra Retake Requests
                </h2>
                <p className="text-xs text-[#475569]">
                  Status updates for additional assessment attempts reviewed by
                  OrionCampus Administration.
                </p>
              </div>
            </div>
            <Link
              href="/exam"
              className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
            >
              Open Assessment Center
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-[#E2E8F0]">
            {retakeRequests.map((req) => (
              <li
                key={req.id}
                className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {req.assessmentTitle}
                  </p>
                  <p
                    className="mt-0.5 text-xs text-[#64748B]"
                    suppressHydrationWarning
                  >
                    {req.courseTitle} &middot; Submitted{" "}
                    {formatShortDate(req.createdAt)}
                  </p>
                  {req.adminNote && (
                    <p className="mt-1 text-xs text-[#475569]">
                      Admin note: {req.adminNote}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {req.status === "approved" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Approved (+{req.extraAttemptsGranted})
                    </span>
                  ) : req.status === "rejected" ? (
                    <span className="inline-flex items-center rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
                      Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Pending Review
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Earned Certificates Section */}
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#1B3B8C]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Earned Certificates
              </h2>
              <p className="text-xs text-[#475569]">
                Official credentials issued after passing a Course Final Exam.
              </p>
            </div>
          </div>
          <Link
            href="/exam"
            className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
          >
            Open Exam Center
          </Link>
        </div>

        {earnedCertificates.length === 0 ? (
          <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5 sm:flex-row sm:items-center">
            <p className="max-w-xl text-sm leading-relaxed text-[#475569]">
              You have not earned a certificate yet. Complete 80% of a course,
              unlock and pass its Course Final Exam, and your printable,
              publicly verifiable certificate will appear here.
            </p>
            <Link
              href="/exam"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC]"
            >
              <span>Check Exam Eligibility</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {earnedCertificates.map((cert) => (
              <div
                key={cert.certificateCode}
                className="flex flex-col justify-between rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-5"
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified Credential
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-[#0F172A]">
                    {cert.courseTitle}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#166534]">
                    {cert.certificateCode}
                  </p>
                  <p
                    className="mt-2 text-xs text-[#334155] tabular-nums"
                    suppressHydrationWarning
                  >
                    Score: {cert.scorePercent}% &middot; Issued{" "}
                    {formatShortDate(cert.issuedAt)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#BBF7D0] pt-3">
                  <Link
                    href={`/certificate?course=${encodeURIComponent(cert.courseSlug)}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#15803D] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[#166534]"
                  >
                    <span>View &amp; Print</span>
                  </Link>
                  <Link
                    href={`/verify/${encodeURIComponent(cert.certificateCode)}`}
                    className="inline-flex items-center gap-1 rounded-md border border-[#86EFAC] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#15803D] hover:bg-[#DCFCE7]"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Two-Column Band */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recently Read Topics & Recent Lab Activity */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Library
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Recently Read Topics
                </h2>
              </div>
              <Link
                href="/topics"
                className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
              >
                Open Topic Library
              </Link>
            </div>

            {recentTopics.length === 0 ? (
              <p className="mt-4 text-sm text-[#475569]">
                You have not opened any Topic Library guides yet. Search any
                Networking, Cybersecurity, or Systems Analysis &amp; Design
                concept anytime.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2E8F0]">
                {recentTopics.map((topic) => (
                  <li key={topic.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/topics/${topic.slug}`}
                      className="group flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                          {topic.title}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#475569]">
                          {topic.summary}
                        </p>
                      </div>
                      <span
                        className="shrink-0 text-[11px] text-[#64748B]"
                        suppressHydrationWarning
                      >
                        {formatShortDate(topic.lastReadAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FlaskConical
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Recent Lab Activity
                </h2>
              </div>
              <Link
                href="/labs"
                className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
              >
                All Practice Labs
              </Link>
            </div>

            {recentLabs.length === 0 ? (
              <p className="mt-4 text-sm text-[#475569]">
                No lab attempts recorded yet. Try an interactive subnetting
                drill, CLI simulation, or security CTF challenge.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2E8F0]">
                {recentLabs.map((item) => (
                  <li key={item.labId} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/labs/${item.slug}`}
                      className="group flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                          {item.moduleNumber > 0
                            ? `M${String(item.moduleNumber).padStart(2, "0")}: ${item.title}`
                            : item.title}
                        </p>
                        <p
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#64748B]"
                          suppressHydrationWarning
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{item.courseTitle}</span>
                          <span>&middot;</span>
                          <span>{formatShortDate(item.lastAttemptedAt)}</span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                          item.passed
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                        }`}
                      >
                        {item.passed ? `Passed ${item.score}%` : `${item.score}%`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right: Profile Completeness & Interview Prep */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCog
                  className="h-5 w-5 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Profile Completeness
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                {profilePercent}%
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full ${
                  profilePercent >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                }`}
                style={{ width: `${profilePercent}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#475569]">
              {profilePercent >= 100
                ? "Your student profile is complete with your photo, contact details, and background."
                : `${profileFilled} of ${profileChecks.length} profile details completed (photo, phone, date of birth, gender, occupation, institute).`}
            </p>

            <Link
              href="/profile"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC]"
            >
              <span>Manage Student Profile</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>

          <section className="rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-6">
            <div className="flex items-center gap-2">
              <Briefcase
                className="h-5 w-5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Career Interview Prep
              </h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              Practice 110 plain-English questions across 11 role tracks
              spanning Computer Networking, Cybersecurity, and Information
              System Analysis and Design—with Study Bank and Timed Mock modes.
            </p>
            <Link
              href="/interview-prep"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              <span>Open Interview Prep</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
