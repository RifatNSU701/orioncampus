import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  FlaskConical,
  Layers,
  Lock,
  MessageSquare,
  Network,
  Shield,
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
import { fetchCourseHubData } from "@/lib/course-data";
import { getCourseExamsWithEligibility } from "@/lib/exam-eligibility";
import { CourseEnrollButton } from "@/components/CourseEnrollButton";
import { CourseReviewsSection } from "@/components/CourseReviewsSection";

export const metadata: Metadata = {
  title: "Course Overview",
  description:
    "Explore curriculum structure, enrollment, assessment milestones, and student reviews on OrionCampus.",
};

function CourseDetailLoading() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Academic Program
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading curriculum overview...
        </h1>
      </div>
    </section>
  );
}

function resolveCanonicalSlug(raw: string): string {
  const normalized = raw.trim().toLowerCase();
  if (
    normalized === NETWORKING_COURSE_SLUG ||
    normalized === "networking"
  ) {
    return NETWORKING_COURSE_SLUG;
  }
  if (
    normalized === CYBERSECURITY_COURSE_SLUG ||
    normalized === "cybersecurity"
  ) {
    return CYBERSECURITY_COURSE_SLUG;
  }
  if (
    normalized === ISAD_COURSE_SLUG ||
    normalized === ISAD_SECTOR_SLUG ||
    normalized === "isad"
  ) {
    return ISAD_COURSE_SLUG;
  }
  if (
    normalized === PHYSICS_COURSE_SLUG ||
    normalized === PHYSICS_SECTOR_SLUG
  ) {
    return PHYSICS_COURSE_SLUG;
  }
  if (
    normalized === AI_COURSE_SLUG ||
    normalized === AI_SECTOR_SLUG ||
    normalized === "ai"
  ) {
    return AI_COURSE_SLUG;
  }
  return normalized;
}

async function CourseDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const canonicalSlug = resolveCanonicalSlug(slug);
  const data = await fetchCourseHubData(canonicalSlug);

  if (data.error || !data.course) {
    notFound();
  }

  const course = data.course;
  const standardTitle = getStandardCourseTitle(course.slug, course.title);
  const isCyber = course.slug === CYBERSECURITY_COURSE_SLUG;
  const isIsad = course.slug === ISAD_COURSE_SLUG;
  const isPhysics = course.slug === PHYSICS_COURSE_SLUG;
  const isAi = course.slug === AI_COURSE_SLUG;
  const hasSubModules = isPhysics || isAi;
  const moduleOneLesson = data.allLessons.find((l) => l.moduleNumber === 1);
  const courseReaderHref = isCyber
    ? "/course?track=cybersecurity"
    : isIsad
      ? `/course?track=${ISAD_SECTOR_SLUG}`
      : isPhysics
        ? moduleOneLesson
          ? `/course/${moduleOneLesson.slug}`
          : `/courses/${PHYSICS_COURSE_SLUG}`
        : isAi
          ? moduleOneLesson
            ? `/course/${moduleOneLesson.slug}`
            : `/courses/${AI_COURSE_SLUG}`
          : "/course";
  const examTrack = isCyber
    ? "cybersecurity"
    : isIsad
      ? ISAD_SECTOR_SLUG
      : isPhysics
        ? PHYSICS_SECTOR_SLUG
        : isAi
          ? AI_SECTOR_SLUG
          : "networking";
  const totalLabs = data.phases.reduce(
    (sum, p) => sum + p.modules.reduce((mSum, m) => mSum + m.labs.length, 0),
    0
  );
  const totalHours = Math.round((data.totalEstimatedMinutes / 60) * 10) / 10;

  let currentUserId: string | null = null;
  let enrollmentStatus: "none" | "enrolled" | "completed" | "dropped" = "none";

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    currentUserId = user?.id ?? null;

    if (user) {
      const enrollRes = await supabase
        .from("course_enrollments")
        .select("status")
        .eq("user_id", user.id)
        .eq("course_id", course.id)
        .maybeSingle();

      if (!enrollRes.error && enrollRes.data?.status) {
        const st = enrollRes.data.status;
        if (st === "enrolled" || st === "completed" || st === "dropped") {
          enrollmentStatus = st;
        }
      }
    }
  }

  const examStatuses = await getCourseExamsWithEligibility(
    course.slug,
    currentUserId
  );

  // Load granular sub-modules (e.g., Elementary Physics 1.1-21.4) when present.
  const subModulesByModuleId = new Map<
    string,
    Array<{ id: string; code: string; title: string; orderIndex: number }>
  >();
  const completedSubModuleIds = new Set<string>();
  if (hasSubModules && isSupabaseConfigured()) {
    const supabase = await createClient();
    const [subsRes, subProgRes] = await Promise.all([
      supabase
        .from("sub_modules")
        .select("id, module_id, code, title, order_index")
        .eq("course_id", course.id)
        .order("global_order", { ascending: true }),
      currentUserId
        ? supabase
            .from("sub_module_progress")
            .select("sub_module_id")
            .eq("user_id", currentUserId)
            .eq("course_id", course.id)
            .eq("completed", true)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (!subsRes.error && subsRes.data) {
      for (const sm of subsRes.data) {
        const list = subModulesByModuleId.get(sm.module_id) ?? [];
        list.push({
          id: sm.id,
          code: sm.code,
          title: sm.title,
          orderIndex: sm.order_index,
        });
        subModulesByModuleId.set(sm.module_id, list);
      }
    }
    if (!subProgRes.error && subProgRes.data) {
      for (const row of subProgRes.data) {
        completedSubModuleIds.add(row.sub_module_id);
      }
    }
  }

  const Icon = isCyber ? Shield : isIsad ? Layers : isPhysics ? Atom : isAi ? Brain : Network;
  const classCount = isCyber ? 4 : isIsad ? 2 : 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Back Link */}
      <div>
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to All Academic Programs</span>
        </Link>
      </div>

      {/* Formal Course Header */}
      <header className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="h-1.5 w-full bg-[#1B3B8C]" />
        <div className="grid grid-cols-1 gap-8 p-7 sm:p-9 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                {course.sectorTitle} Program
              </span>
              {classCount > 0 && (
                <span className="rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 text-[11px] font-medium text-[#1B3B8C]">
                  {classCount}-Class Sequence
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              {standardTitle}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              {course.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569] sm:text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
                {data.phases.length} phases &middot; {data.totalLessons} modules
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FlaskConical className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
                {totalLabs} applied labs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
                About {totalHours} hours
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                {examStatuses.length} gated assessment
                {examStatuses.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5 lg:col-span-4">
            <CourseEnrollButton
              courseId={course.id}
              courseSlug={course.slug}
              isSignedIn={Boolean(currentUserId)}
              initialStatus={enrollmentStatus}
              nextPath={`/courses/${course.slug}`}
            />

            <Link
              href={courseReaderHref}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <span>Open Full Curriculum</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {currentUserId &&
              (enrollmentStatus === "enrolled" ||
                enrollmentStatus === "completed") && (
                <Link
                  href={`/messages?course=${encodeURIComponent(course.id)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>Open Course Room</span>
                </Link>
              )}

            {!currentUserId && moduleOneLesson && (
              <Link
                href={`/course/${moduleOneLesson.slug}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <span>Preview Module 1 Free</span>
              </Link>
            )}

            <p className="text-center text-[11px] leading-relaxed text-[#64748B]">
              Module 1 is open to preview. Enrolling saves this program to your
              Dashboard.
            </p>
          </div>
        </div>
      </header>

      {/* Curriculum Phases Outline */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              Curriculum Syllabus
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Ordered instructional phases leading to gated assessments and a
              verifiable credential.
            </p>
          </div>
          <Link
            href={courseReaderHref}
            className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
          >
            Open interactive syllabus
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.phases.map((phase) => (
            <div
              key={phase.phaseTitle}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                  {phase.phaseTitle}
                </h3>
                {classCount > 0 && (
                  <span className="shrink-0 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1B3B8C] uppercase">
                    Class {phase.yearNumber}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                {phase.modules.length} modules &middot; ~{phase.totalMinutes} min
              </p>
              <ul className="mt-3 space-y-2.5 text-xs text-[#334155]">
                {phase.modules.map((mod) => {
                  const locked = !currentUserId && mod.moduleNumber > 1;
                  const subs = subModulesByModuleId.get(mod.id) ?? [];
                  const lessonSlug = mod.lesson?.slug ?? null;
                  return (
                    <li key={mod.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        {lessonSlug && !locked ? (
                          <Link
                            href={`/course/${lessonSlug}`}
                            className="truncate font-medium text-[#0F172A] hover:text-[#1B3B8C]"
                          >
                            <span className="mr-1.5 font-mono text-[11px] text-[#1B3B8C]">
                              M{String(mod.moduleNumber).padStart(2, "0")}
                            </span>
                            {mod.title}
                          </Link>
                        ) : (
                          <span className="truncate">
                            <span className="mr-1.5 font-mono text-[11px] text-[#1B3B8C]">
                              M{String(mod.moduleNumber).padStart(2, "0")}
                            </span>
                            {mod.title}
                          </span>
                        )}
                        {locked ? (
                          <Lock
                            className="h-3 w-3 shrink-0 text-[#94A3B8]"
                            aria-hidden="true"
                          />
                        ) : !currentUserId && mod.moduleNumber === 1 ? (
                          <span className="shrink-0 rounded bg-[#F0FDF4] px-1.5 py-0.5 text-[10px] font-medium text-[#15803D]">
                            Free
                          </span>
                        ) : null}
                      </div>
                      {hasSubModules && subs.length > 0 && (
                        <ul className="ml-6 space-y-1 border-l border-[#E2E8F0] pl-3">
                          {subs.map((sm) => {
                            const done = completedSubModuleIds.has(sm.id);
                            return (
                              <li
                                key={sm.id}
                                className="flex items-center justify-between gap-2 text-[11px] text-[#475569]"
                              >
                                <span className="truncate">
                                  <span className="mr-1 font-mono font-semibold text-[#64748B]">
                                    {sm.code}
                                  </span>
                                  {sm.title}
                                </span>
                                {done && (
                                  <CheckCircle2
                                    className="h-3 w-3 shrink-0 text-[#15803D]"
                                    aria-hidden="true"
                                  />
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Assessment & Credential Summary */}
      {examStatuses.length > 0 && (
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Assessment Milestones
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Requires at least 80% module completion, prior exams passed, and
                a mandatory Course Evaluation prior to the Course Final Exam.
              </p>
            </div>
            <Link
              href={`/exam?track=${encodeURIComponent(examTrack)}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC]"
            >
              <span>View Exam Center</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {examStatuses.map((item) => (
              <div
                key={item.exam.slug}
                className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-[#1B3B8C] uppercase">
                    {item.exam.examType === "class_final"
                      ? `Class ${item.exam.classNumber ?? ""} Exam`
                      : "Course Final"}
                  </span>
                  {item.exam.unlocksCertificate && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#15803D]">
                      <Award className="h-3 w-3" aria-hidden="true" />
                      Certificate
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                  {item.exam.title}
                </p>
                <p className="mt-1 text-[#475569] tabular-nums">
                  {item.exam.questionCount} questions &middot;{" "}
                  {item.exam.timeLimitMinutes} min &middot; Pass{" "}
                  {item.exam.passScorePct}%
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Student Reviews & Private Issue Reporting */}
      <CourseReviewsSection
        courseId={course.id}
        courseTitle={standardTitle}
        isSignedIn={Boolean(currentUserId)}
        loginNextPath={`/courses/${course.slug}`}
      />

      {/* Subtle Academic References Footer (Physics course page only) */}
      {isPhysics && (
        <footer className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-5 py-4 text-xs leading-relaxed text-[#64748B]">
          <p className="inline-flex items-center gap-1.5 font-semibold tracking-wider text-[#475569] uppercase">
            <Atom className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
            Academic References
          </p>
          <p className="mt-1.5">
            Core concepts, problem structures, and SI conventions align with standard introductory physics references including Halliday, Resnick &amp; Walker (<em>Fundamentals of Physics</em>), Young &amp; Freedman (<em>University Physics</em>), Serway &amp; Jewett (<em>Physics for Scientists and Engineers</em>), and standard upper-secondary regional physics syllabi. All lesson prose, analogies, diagrams, and assessment banks on OrionCampus are independently authored.
          </p>
        </footer>
      )}
    </div>
  );
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<CourseDetailLoading />}>
      <CourseDetailContent params={params} />
    </Suspense>
  );
}
