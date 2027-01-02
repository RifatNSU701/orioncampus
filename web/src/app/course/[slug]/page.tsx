import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
} from "lucide-react";
import {
  AI_COURSE_SLUG,
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  PHYSICS_COURSE_SLUG,
} from "@/lib/course-constants";
import { fetchLessonDetailData } from "@/lib/course-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { loadModuleAssessmentBadge } from "@/lib/assessment-queries";
import { LessonReaderShell } from "@/components/LessonReaderShell";
import type { PhysicsSubModuleItem } from "@/components/PhysicsSubModuleViewer";

export const metadata: Metadata = {
  title: "Course Lesson",
  description:
    "Clear structured lessons across Computer Networking, Cybersecurity, Information System Analysis and Design, Elementary Physics, and Artificial Intelligence on OrionCampus.",
};

function LessonLoadingState() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          OrionCampus Lesson
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading lesson...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Preparing the lesson content and course outline.
        </p>
      </div>
    </section>
  );
}

async function LessonContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchLessonDetailData(slug);

  if (!data) {
    notFound();
  }

  // Server-side Module-1-only guest preview gate:
  // Never pass lesson Markdown or key takeaways to the client for Modules 2+.
  if (!data.isSignedIn && data.currentLesson.moduleNumber > 1) {
    const courseSlug = data.course?.slug ?? "";
    const isCyber = courseSlug === CYBERSECURITY_COURSE_SLUG;
    const isIsad = courseSlug === ISAD_COURSE_SLUG;
    const isPhysics = courseSlug === PHYSICS_COURSE_SLUG;
    const isAi = courseSlug === AI_COURSE_SLUG;
    const isMultiClass = isCyber || isIsad;
    const courseHref = isCyber
      ? "/course?track=cybersecurity"
      : isIsad
        ? `/course?track=${ISAD_SECTOR_SLUG}`
        : isPhysics
          ? `/courses/${PHYSICS_COURSE_SLUG}`
          : isAi
            ? `/courses/${AI_COURSE_SLUG}`
            : "/course";
    const moduleOneLesson = data.allLessons.find(
      (lesson) => lesson.moduleNumber === 1
    );
    const nextParam = encodeURIComponent(`/course/${slug}`);

    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="ml-1 inline-flex items-center rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1B3B8C]">
              Module {String(data.currentLesson.moduleNumber).padStart(2, "0")}
            </span>
            {isMultiClass && (
              <span className="inline-flex items-center rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1B3B8C]">
                Class {data.currentLesson.yearNumber}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-[#475569] tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              About {data.currentLesson.estimatedMinutes} min
            </span>
          </div>

          <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            {data.course?.title ?? "OrionCampus Course"} &middot;{" "}
            {data.currentLesson.phaseTitle}
          </p>

          <h1 className="mt-2 font-serif text-3xl leading-tight font-semibold text-[#0F172A] sm:text-4xl">
            Sign in to continue this course
          </h1>

          <p className="mt-3 text-sm font-medium text-[#334155] sm:text-base">
            Locked lesson: {data.currentLesson.title}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Module 1 of every OrionCampus course is open as a free preview.
            Create a free account or sign in to unlock all modules, interactive
            visual diagrams, hands-on labs, saved progress, and verifiable
            certificates.
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-xs text-[#334155] sm:grid-cols-2 sm:text-sm">
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              Full textbook lessons across all modules
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              Interactive labs, CLI drills &amp; CTFs
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              Synced progress across web &amp; Android
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              Gated exams &amp; verifiable certificates
            </li>
          </ul>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href={`/auth/login?next=${nextParam}`}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={`/auth/signup?next=${nextParam}`}
              className="inline-flex items-center justify-center rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-6 py-2.5 text-sm font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
            >
              Create Free Account
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5 text-xs font-medium">
            <Link
              href={courseHref}
              className="inline-flex items-center gap-1.5 text-[#475569] transition-colors hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Course Overview</span>
            </Link>

            {moduleOneLesson && (
              <Link
                href={`/course/${moduleOneLesson.slug}`}
                className="inline-flex items-center gap-1.5 text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                <span>Read Module 1 Free Preview</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>
    );
  }

  let moduleAssessment = null;
  let physicsSubModules: PhysicsSubModuleItem[] = [];
  let moduleQuizAssessmentId: string | null = null;
  const isPhysicsCourse = data.course?.slug === PHYSICS_COURSE_SLUG;
  const isAiCourse = data.course?.slug === AI_COURSE_SLUG;
  const hasSubModulesCourse = isPhysicsCourse || isAiCourse;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    let userId: string | null = null;
    if (data.isSignedIn) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
      if (userId) {
        moduleAssessment = await loadModuleAssessmentBadge(
          supabase,
          userId,
          data.currentLesson.moduleId,
          data.course?.title ?? "OrionCampus"
        );
      }
    }

    if (hasSubModulesCourse) {
      const [subsRes, progRes, defsRes] = await Promise.all([
        supabase
          .from("sub_modules")
          .select(
            "id, order_index, slug, code, title, summary, content_markdown, formulas_markdown, real_life_example, estimated_minutes"
          )
          .eq("module_id", data.currentLesson.moduleId)
          .order("order_index", { ascending: true }),
        userId
          ? supabase
              .from("sub_module_progress")
              .select("sub_module_id")
              .eq("user_id", userId)
              .eq("module_id", data.currentLesson.moduleId)
              .eq("completed", true)
          : Promise.resolve({ data: [], error: null }),
        isPhysicsCourse
          ? supabase
              .from("assessment_definitions")
              .select("id, sub_module_id, assessment_type")
              .eq("module_id", data.currentLesson.moduleId)
              .in("assessment_type", ["sub_module_exam", "module_quiz"])
          : Promise.resolve({ data: [], error: null }),
      ]);

      const doneSubSet = new Set(
        (progRes.data ?? []).map((r) => r.sub_module_id)
      );
      const subExamIdBySubId = new Map<string, string>();
      if (!defsRes.error && defsRes.data) {
        for (const d of defsRes.data) {
          if (d.assessment_type === "sub_module_exam" && d.sub_module_id) {
            subExamIdBySubId.set(d.sub_module_id, d.id);
          } else if (d.assessment_type === "module_quiz") {
            moduleQuizAssessmentId = d.id;
          }
        }
      }

      if (!subsRes.error && subsRes.data) {
        physicsSubModules = subsRes.data.map((sm) => ({
          id: sm.id,
          orderIndex: sm.order_index,
          slug: sm.slug,
          code: sm.code,
          title: sm.title,
          summary: sm.summary,
          contentMarkdown: sm.content_markdown,
          formulasMarkdown: sm.formulas_markdown,
          realLifeExample: sm.real_life_example,
          estimatedMinutes: sm.estimated_minutes,
          completed: doneSubSet.has(sm.id),
          examAssessmentId: subExamIdBySubId.get(sm.id) ?? null,
        }));
      }
    }
  }

  return (
    <LessonReaderShell
      data={data}
      moduleAssessment={moduleAssessment}
      physicsSubModules={physicsSubModules}
      moduleQuizAssessmentId={moduleQuizAssessmentId}
    />
  );
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<LessonLoadingState />}>
      <LessonContent params={params} />
    </Suspense>
  );
}
