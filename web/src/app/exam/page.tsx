import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Award, Layers, Network, Shield } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { ISAD_SECTOR_SLUG } from "@/lib/course-constants";
import { getPublicExamQuestionsBySlug } from "@/lib/exam-catalog";
import {
  getAllCourseExamsWithEligibility,
  getSingleExamContext,
} from "@/lib/exam-eligibility";
import { ExamStatusCard } from "@/components/exam/ExamStatusCard";
import { FinalExamClient } from "@/components/exam/FinalExamClient";

export const metadata: Metadata = {
  title: "Exams",
  description:
    "Take gated Class Final and Course Final Exams across Networking, Cybersecurity, and Systems Analysis & Design on OrionCampus.",
};

function ExamLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Exam Center
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading exam center...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Checking your completed modules, prerequisites, and exam history.
        </p>
      </div>
    </section>
  );
}

async function ExamPageContent({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; track?: string }>;
}) {
  const resolvedSearch = await searchParams;
  const requestedExamSlug = resolvedSearch.exam?.trim().toLowerCase() ?? "";
  const trackFilter = resolvedSearch.track?.trim().toLowerCase() ?? "all";

  let userId: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  }

  // Specific exam hall view
  if (requestedExamSlug) {
    const context = await getSingleExamContext(requestedExamSlug, userId);
    const questions = getPublicExamQuestionsBySlug(requestedExamSlug);

    if (!context || questions.length === 0) {
      return (
        <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-7">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#0F172A]">
                  Exam not found
                </h1>
                <p className="mt-2 text-sm text-[#92400E]">
                  We could not locate exam &ldquo;{requestedExamSlug}&rdquo;.
                  Browse the Exam Center below to select an available exam.
                </p>
                <Link
                  href="/exam"
                  className="mt-5 inline-flex rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  Open Exam Center
                </Link>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <FinalExamClient
          examSlug={context.status.exam.slug}
          examTitle={context.status.exam.title}
          courseSlug={context.status.exam.courseSlug}
          courseTitle={context.status.exam.courseTitle}
          courseHref={context.courseHref}
          unlocksCertificate={context.status.exam.unlocksCertificate}
          eligibility={context.status}
          questions={questions}
          passingScore={context.status.exam.passScorePct}
          durationMinutes={context.status.exam.timeLimitMinutes}
          isSignedIn={Boolean(userId)}
          pastAttempts={context.pastAttempts}
        />
      </div>
    );
  }

  // Universal Exam Center hub view
  const bundles = await getAllCourseExamsWithEligibility(userId);
  const validTracks = new Set([
    "networking",
    "cybersecurity",
    ISAD_SECTOR_SLUG,
  ]);
  const filteredBundles = validTracks.has(trackFilter)
    ? bundles.filter((b) => b.course.sectorSlug === trackFilter)
    : bundles;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          <Award className="h-4 w-4" aria-hidden="true" />
          OrionCampus Exam Center
        </span>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Class &amp; Course Final Exams
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Every exam across OrionCampus uses the same fair mastery gate: finish
          at least 80% of the required modules and pass all earlier exams in
          order. Official verifiable certificates unlock only after passing a
          course&rsquo;s Course Final Exam.
        </p>

        {/* Track Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href="/exam"
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              !validTracks.has(trackFilter)
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            All Courses
          </Link>
          <Link
            href="/exam?track=networking"
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              trackFilter === "networking"
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            Networking
          </Link>
          <Link
            href="/exam?track=cybersecurity"
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              trackFilter === "cybersecurity"
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Cybersecurity
          </Link>
          <Link
            href={`/exam?track=${ISAD_SECTOR_SLUG}`}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              trackFilter === ISAD_SECTOR_SLUG
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Systems Analysis &amp; Design
          </Link>
        </div>
      </header>

      {filteredBundles.length === 0 ? (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
          No published course exams found yet. Run the course and exam seed
          migrations in Supabase to populate exam schedules.
        </div>
      ) : (
        <div className="space-y-10">
          {filteredBundles.map((bundle) => {
            const Icon =
              bundle.course.sectorSlug === "cybersecurity"
                ? Shield
                : bundle.course.sectorSlug === ISAD_SECTOR_SLUG
                  ? Layers
                  : Network;
            const courseHref =
              bundle.course.sectorSlug === "cybersecurity"
                ? "/course?track=cybersecurity"
                : bundle.course.sectorSlug === ISAD_SECTOR_SLUG
                  ? `/course?track=${ISAD_SECTOR_SLUG}`
                  : "/course";

            return (
              <section key={bundle.course.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                        {bundle.course.title}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        {bundle.exams.length} gated assessment
                        {bundle.exams.length === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={courseHref}
                    className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
                  >
                    Open Course Curriculum
                  </Link>
                </div>

                <div className="space-y-4">
                  {bundle.exams.map((status) => (
                    <ExamStatusCard key={status.exam.slug} status={status} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ExamPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; track?: string }>;
}) {
  return (
    <Suspense fallback={<ExamLoadingState />}>
      <ExamPageContent searchParams={searchParams} />
    </Suspense>
  );
}
