import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Award } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { loadStudentCourseGradebooks } from "@/lib/assessment-queries";
import { ISAD_SECTOR_SLUG } from "@/lib/course-constants";
import { getPublicExamQuestionsBySlug } from "@/lib/exam-catalog";
import {
  getAllCourseExamsWithEligibility,
  getSingleExamContext,
} from "@/lib/exam-eligibility";
import { FinalExamClient } from "@/components/exam/FinalExamClient";
import { ExamCenterClient } from "@/components/exam/ExamCenterClient";

export const metadata: Metadata = {
  title: "Assessment Center & Gradebook",
  description:
    "Track weighted course grades and take proctored Module Exams, Lab Assessments, and Course Final Exams on OrionCampus.",
};

function ExamLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Assessment Center
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading assessment center...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Checking your weighted gradebook, completed modules, and exam history.
        </p>
      </div>
    </section>
  );
}

async function ExamPageContent({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; track?: string; tab?: string }>;
}) {
  const resolvedSearch = await searchParams;
  const requestedExamSlug = resolvedSearch.exam?.trim().toLowerCase() ?? "";
  const rawTrack = resolvedSearch.track?.trim().toLowerCase() ?? "";
  const rawTab = resolvedSearch.tab?.trim().toLowerCase() ?? "final";

  const initialSubTab =
    rawTab === "modules" || rawTab === "labs" ? rawTab : "final";

  let userId: string | null = null;
  let supabase: Awaited<ReturnType<typeof createClient>> | null = null;
  if (isSupabaseConfigured()) {
    supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  }

  // Legacy / Class Milestone single exam hall view (?exam=<slug>)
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
                  Browse the Assessment Center below to select an available
                  assessment.
                </p>
                <Link
                  href="/exam"
                  className="mt-5 inline-flex rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  Open Assessment Center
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

  // Upgraded Weighted Assessment Center Hub
  const [gradebookData, legacyBundles] = await Promise.all([
    supabase
      ? loadStudentCourseGradebooks(supabase, userId)
      : Promise.resolve({ schemaReady: false, courses: [] }),
    getAllCourseExamsWithEligibility(userId),
  ]);

  const legacyByCourseId = new Map(
    legacyBundles.map((bundle) => [bundle.course.id, bundle])
  );

  const entries = gradebookData.courses.map((payload) => {
    const legacy = legacyByCourseId.get(payload.course.id);
    const classMilestoneExams = (legacy?.exams ?? []).filter(
      (e) => e.exam.examType === "class_final"
    );
    return {
      payload,
      classMilestoneExams,
    };
  });

  const validTracks = new Set([
    "networking",
    "cybersecurity",
    ISAD_SECTOR_SLUG,
  ]);
  const initialTrackSlug = validTracks.has(rawTrack) ? rawTrack : "networking";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          <Award className="h-4 w-4" aria-hidden="true" />
          OrionCampus Assessment Center
        </span>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Weighted Gradebook &amp; Exams
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Earn your official certificate with a balanced mastery score: Module
          Exams (45%), Lab Assessments (20%), and the proctored Course Final
          Exam (35%). Reach at least 70% overall and pass the Course Final Exam
          to qualify.
        </p>
      </header>

      <ExamCenterClient
        entries={entries}
        initialTrackSlug={initialTrackSlug}
        initialSubTab={initialSubTab}
        isSignedIn={Boolean(userId)}
      />
    </div>
  );
}

export default function ExamPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; track?: string; tab?: string }>;
}) {
  return (
    <Suspense fallback={<ExamLoadingState />}>
      <ExamPageContent searchParams={searchParams} />
    </Suspense>
  );
}
