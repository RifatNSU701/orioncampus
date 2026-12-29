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
  Network,
  Shield,
} from "lucide-react";
import { fetchCourseHubData } from "@/lib/course-data";
import { CourseAccordion } from "@/components/CourseAccordion";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Networking Course",
  description:
    "Complete Networking Mastery: Zero to Advanced. 8 phases and 23 plain-English modules.",
};

function CourseLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Networking Sector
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

async function CourseHubContent() {
  const data = await fetchCourseHubData();

  if (data.error || !data.course) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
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
                  "Apply the course seed migration to populate all 23 Networking modules."}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                Back to Home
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

  const ctaLabel =
    isCourseCompleted
      ? "Review Module 1"
      : completedCount > 0
        ? "Continue Next Lesson"
        : "Start Module 1";

  const ctaHref = isCourseCompleted
    ? data.allLessons[0]
      ? `/course/${data.allLessons[0].slug}`
      : "/course"
    : nextLesson
      ? `/course/${nextLesson.slug}`
      : "/course";

  const initialOpenPhaseTitle = nextLesson?.phaseTitle;
  const totalHours = Math.round((data.totalEstimatedMinutes / 60) * 10) / 10;

  let hasCertificate = false;
  if (data.isSignedIn) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: certRow } = await supabase
          .from("exam_attempts")
          .select("certificate_code")
          .eq("user_id", user.id)
          .eq("passed", true)
          .not("certificate_code", "is", null)
          .limit(1)
          .maybeSingle();
        hasCertificate = Boolean(certRow?.certificate_code);
      }
    } catch {
      hasCertificate = false;
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Compact Sector Strip */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-xs font-medium text-[#15803D]">
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            Networking (Active)
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-xs font-medium text-[#B45309]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Cybersecurity (Coming Soon)
          </span>
        </div>
        <p className="text-xs text-[#64748B]">
          Physics, Mechanics, Chemistry, and Biology will follow the same
          single-course model.
        </p>
      </div>

      {/* Course Hero Card */}
      <section className="mt-6 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                Flagship Course &middot; {data.course.levelRange}
              </span>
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
                <BookOpen className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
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
                Reading is open to everyone.{" "}
                <Link
                  href="/auth/login?next=/course"
                  className="font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                >
                  Sign in
                </Link>{" "}
                to save your progress.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 8-Phase Curriculum Roadmap */}
      <section className="mt-10">
        <h2 className="mb-4 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
          Course Curriculum
        </h2>
        <CourseAccordion
          phases={data.phases}
          completedLessonIds={data.completedLessonIds}
          passedLabIds={data.passedLabIds}
          initialOpenPhaseTitle={initialOpenPhaseTitle}
        />
      </section>

      {/* Capstone Final Exam & Certificate Card */}
      <section className="mt-10 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              <Award className="h-4 w-4" aria-hidden="true" />
              Capstone Assessment
            </span>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
              Capstone: Final Exam &amp; Official Certificate
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Ready to prove your skills across all 8 phases? Take the timed
              30-question final exam (75% passing score) to unlock a printable,
              publicly verifiable OrionCampus Certificate of Mastery.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/exam"
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <span>{hasCertificate ? "Retake Final Exam" : "Take Final Exam"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {hasCertificate && (
              <Link
                href="/certificate"
                className="inline-flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-2.5 text-sm font-medium text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>View Certificate</span>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CoursePage() {
  return (
    <Suspense fallback={<CourseLoadingState />}>
      <CourseHubContent />
    </Suspense>
  );
}
