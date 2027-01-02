import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Network,
  Shield,
} from "lucide-react";
import {
  CYBERSECURITY_CLASS_META,
  CYBERSECURITY_COURSE_SLUG,
  fetchCourseHubData,
  ISAD_CLASS_META,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
  resolveCourseSlugFromTrack,
} from "@/lib/course-data";
import { getCourseExamsWithEligibility } from "@/lib/exam-eligibility";
import { CourseAccordion } from "@/components/CourseAccordion";
import { CybersecurityCurriculumClient } from "@/components/CybersecurityCurriculumClient";
import { ExamStatusCard } from "@/components/exam/ExamStatusCard";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Explore OrionCampus flagship courses in Computer Networking, Cybersecurity, Information System Analysis and Design, Elementary Physics, and Artificial Intelligence.",
};

function CourseLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Academic Curriculum
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading curriculum...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Fetching phases, modules, and your progress from OrionCampus.
        </p>
      </div>
    </section>
  );
}

async function CourseHubContent({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const resolvedSearch = await searchParams;
  const activeCourseSlug = resolveCourseSlugFromTrack(resolvedSearch.track);
  const isCyber = activeCourseSlug === CYBERSECURITY_COURSE_SLUG;
  const isIsad = activeCourseSlug === ISAD_COURSE_SLUG;
  const isMultiClass = isCyber || isIsad;
  const activeTrackHref = isCyber
    ? "/course?track=cybersecurity"
    : isIsad
      ? `/course?track=${ISAD_SECTOR_SLUG}`
      : "/course";
  const data = await fetchCourseHubData(activeCourseSlug);

  if (data.error || !data.course) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-2.5">
          <Link
            href="/course"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !isMultiClass
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            Networking
          </Link>
          <Link
            href="/course?track=cybersecurity"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isCyber
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Cybersecurity
          </Link>
          <Link
            href={`/course?track=${ISAD_SECTOR_SLUG}`}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isIsad
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Systems Analysis &amp; Design
          </Link>
        </div>

        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Course curriculum is not ready yet
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#92400E]">
                {data.error ||
                  "Apply the course seed migration in Supabase to load this flagship course."}
              </p>
              <Link
                href={isMultiClass ? "/course" : "/"}
                className="mt-5 inline-flex items-center rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                {isMultiClass ? "View Networking Course" : "Back to Home"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const completedSet = new Set(data.completedLessonIds);
  const completedCount = data.completedLessonIds.length;
  const totalLessons = data.totalLessons;
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const isCourseCompleted =
    Boolean(data.courseCompletedAt) ||
    (totalLessons > 0 && completedCount >= totalLessons);

  const nextLesson =
    data.allLessons.find((lesson) => !completedSet.has(lesson.id)) ??
    data.allLessons[0] ??
    null;

  const ctaLabel = isCourseCompleted
    ? "Review Module 1"
    : completedCount > 0
      ? "Continue Next Lesson"
      : "Start Module 1";

  const ctaHref = isCourseCompleted
    ? data.allLessons[0]
      ? `/course/${data.allLessons[0].slug}`
      : activeTrackHref
    : nextLesson
      ? `/course/${nextLesson.slug}`
      : activeTrackHref;

  const initialOpenPhaseTitle = nextLesson?.phaseTitle;
  const totalHours = Math.round((data.totalEstimatedMinutes / 60) * 10) / 10;

  let currentUserId: string | null = null;
  if (data.isSignedIn) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      currentUserId = user?.id ?? null;
    } catch {
      currentUserId = null;
    }
  }

  const examStatuses = await getCourseExamsWithEligibility(
    activeCourseSlug,
    currentUserId
  );
  const networkingFinalExam =
    examStatuses.find((item) => item.exam.examType === "course_final") ?? null;

  const signInNext = activeTrackHref;
  const hasCyberPublished =
    isCyber ||
    data.availableCourses.some((c) => c.slug === CYBERSECURITY_COURSE_SLUG);
  const hasIsadPublished =
    isIsad ||
    data.availableCourses.some((c) => c.slug === ISAD_COURSE_SLUG);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Compact Sector & Course Track Switcher */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/course"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !isMultiClass
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40 hover:bg-[#FAF9F6]"
            }`}
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Networking</span>
          </Link>

          <Link
            href="/course?track=cybersecurity"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isCyber
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : hasCyberPublished
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40 hover:bg-[#FAF9F6]"
            }`}
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cybersecurity</span>
          </Link>

          <Link
            href={`/course?track=${ISAD_SECTOR_SLUG}`}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isIsad
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : hasIsadPublished
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40 hover:bg-[#FAF9F6]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Systems Analysis &amp; Design</span>
          </Link>
        </div>

        <p className="text-xs text-[#64748B]">
          Switch flagship tracks anytime. Your progress saves separately per
          course.
        </p>
      </div>

      {/* Course Hero Card */}
      <section className="mt-6 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                {data.course.sectorTitle} Flagship &middot;{" "}
                {data.course.levelRange}
              </span>
              {isMultiClass && (
                <span className="inline-flex items-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 text-xs font-medium text-[#1B3B8C]">
                  {isIsad ? "2-Class Roadmap" : "4-Class Roadmap"}
                </span>
              )}
              {isCourseCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Course Completed
                </span>
              )}
            </div>

            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              {data.course.title}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              {data.course.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569] sm:text-sm">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <BookOpen
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                {isIsad ? "2 classes · " : isCyber ? "4 classes · " : ""}
                {data.phases.length} phases &middot; {totalLessons} modules
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
                About {totalHours} hours total
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5 lg:col-span-4">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#475569]">Your Progress</span>
              <span className="font-mono text-[#0F172A] tabular-nums">
                {progressPercent}%
              </span>
            </div>

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full transition-all ${
                  isCourseCompleted ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-[#475569] tabular-nums">
              {completedCount} of {totalLessons} lessons completed
            </p>

            <Link
              href={ctaHref}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {!data.isSignedIn && (
              <p className="mt-3 text-center text-xs leading-relaxed text-[#64748B]">
                Module 1 is open as a free preview.{" "}
                <Link
                  href={`/auth/login?next=${encodeURIComponent(signInNext)}`}
                  className="font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                >
                  Sign in
                </Link>{" "}
                to unlock all modules and save your progress.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Curriculum Roadmap */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            {isIsad
              ? "2-Class Curriculum Roadmap"
              : isCyber
                ? "4-Class Curriculum Roadmap"
                : "Course Curriculum"}
          </h2>
          {isMultiClass && (
            <span className="text-xs text-[#64748B]">
              Filter by class to focus on one phase milestone at a time.
            </span>
          )}
        </div>

        {isMultiClass ? (
          <CybersecurityCurriculumClient
            phases={data.phases}
            completedLessonIds={data.completedLessonIds}
            passedLabIds={data.passedLabIds}
            examStatuses={examStatuses}
            courseSlug={activeCourseSlug}
            initialOpenPhaseTitle={initialOpenPhaseTitle}
            classMeta={isIsad ? ISAD_CLASS_META : CYBERSECURITY_CLASS_META}
            allClassesLabel={isIsad ? "All 2 Classes" : "All 4 Classes"}
            overviewCols={isIsad ? 2 : 4}
            isSignedIn={data.isSignedIn}
            certificateLockHint={
              isIsad
                ? "Unlocks only after you pass the Information System Analysis and Design Course Final Exam."
                : "Unlocks only after you pass the Cybersecurity Course Final Exam."
            }
          />
        ) : (
          <CourseAccordion
            phases={data.phases}
            completedLessonIds={data.completedLessonIds}
            passedLabIds={data.passedLabIds}
            initialOpenPhaseTitle={initialOpenPhaseTitle}
            isSignedIn={data.isSignedIn}
          />
        )}
      </section>

      {/* Bottom Course Milestone Card (Networking only; Cybersecurity renders Class + Course Final Exams inline) */}
      {activeCourseSlug === NETWORKING_COURSE_SLUG && networkingFinalExam && (
        <section className="mt-10 space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              <Award className="h-4 w-4" aria-hidden="true" />
              Capstone Assessment
            </span>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
              Capstone: Final Exam &amp; Official Certificate
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              Complete at least 80% of Networking modules (
              {networkingFinalExam.modulesRequired} of{" "}
              {networkingFinalExam.modulesTotal}) to unlock the final exam. Pass
              with {networkingFinalExam.exam.passScorePct}% or higher to earn
              your verifiable certificate.
            </p>
          </div>

          <ExamStatusCard status={networkingFinalExam} />
        </section>
      )}
    </div>
  );
}

export default function CoursePage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  return (
    <Suspense fallback={<CourseLoadingState />}>
      <CourseHubContent searchParams={searchParams} />
    </Suspense>
  );
}
