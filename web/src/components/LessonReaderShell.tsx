"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FlaskConical,
  Lock,
} from "lucide-react";
import {
  AI_COURSE_SLUG,
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  PHYSICS_COURSE_SLUG,
} from "@/lib/course-constants";
import type { LessonDetailData } from "@/lib/course-data";
import type { ContextualAssessmentBadge } from "@/lib/assessment-queries";
import { resolveAnimationKey } from "@/lib/animation-map";
import { LessonSidebar } from "@/components/LessonSidebar";
import { LessonMarkdown } from "@/components/LessonMarkdown";
import { LessonCompletionBar } from "@/components/LessonCompletionBar";
import { ModuleAssessmentCard } from "@/components/ModuleAssessmentCard";
import {
  PhysicsSubModuleViewer,
  type PhysicsSubModuleItem,
} from "@/components/PhysicsSubModuleViewer";
import { VisualGuidePanel } from "@/components/labs/VisualGuidePanel";

interface LessonReaderShellProps {
  data: LessonDetailData;
  moduleAssessment?: ContextualAssessmentBadge | null;
  physicsSubModules?: PhysicsSubModuleItem[];
  moduleQuizAssessmentId?: string | null;
}

export function LessonReaderShell({
  data,
  moduleAssessment = null,
  physicsSubModules = [],
  moduleQuizAssessmentId = null,
}: LessonReaderShellProps) {
  const [completedIds, setCompletedIds] = useState<string[]>(
    data.completedLessonIds
  );

  function handleToggleComplete(lessonId: string, completed: boolean) {
    setCompletedIds((prev) => {
      if (completed) {
        return prev.includes(lessonId) ? prev : [...prev, lessonId];
      }
      return prev.filter((id) => id !== lessonId);
    });
  }

  const { currentLesson } = data;
  const isCurrentCompleted = completedIds.includes(currentLesson.id);
  const isCyber = data.course?.slug === CYBERSECURITY_COURSE_SLUG;
  const isIsad = data.course?.slug === ISAD_COURSE_SLUG;
  const isPhysics = data.course?.slug === PHYSICS_COURSE_SLUG;
  const isAi = data.course?.slug === AI_COURSE_SLUG;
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
  const courseLabel = isCyber
    ? "Cybersecurity"
    : isIsad
      ? "Information System Analysis and Design"
      : isPhysics
        ? "Elementary Physics"
        : isAi
          ? "Artificial Intelligence"
          : "Computer Networking";
  const courseTitle = data.course?.title ?? "Computer Networking";
  const isFreePreview = !data.isSignedIn && currentLesson.moduleNumber === 1;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="lg:flex lg:items-start lg:gap-8">
        <LessonSidebar
          phases={data.phases}
          currentSlug={currentLesson.slug}
          completedLessonIds={completedIds}
          totalLessons={data.totalLessons}
          courseHref={courseHref}
          isSignedIn={data.isSignedIn}
        />

        <article className="w-full min-w-0 flex-1">
          {/* Breadcrumb */}
          <nav
            aria-label="Lesson breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]"
          >
            <Link
              href={courseHref}
              className="font-medium text-[#1B3B8C] hover:text-[#152E6E]"
            >
              {courseLabel}
            </Link>
            {isMultiClass && (
              <>
                <span aria-hidden="true">/</span>
                <span>Class {currentLesson.yearNumber}</span>
              </>
            )}
            <span aria-hidden="true">/</span>
            <span>{currentLesson.phaseTitle}</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono text-[#334155]">
              Module {currentLesson.moduleNumber}
            </span>
          </nav>

          {/* Header */}
          <header className="mt-4 border-b border-[#E2E8F0] pb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              {isMultiClass && (
                <span className="inline-flex items-center rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1B3B8C]">
                  Class {currentLesson.yearNumber}
                </span>
              )}
              <span className="inline-flex items-center rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1B3B8C]">
                Module {String(currentLesson.moduleNumber).padStart(2, "0")}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#475569] tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                About {currentLesson.estimatedMinutes} min
              </span>
              {isFreePreview && (
                <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                  Free Preview
                </span>
              )}
              {isCurrentCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-3xl leading-[1.18] font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              {currentLesson.title}
            </h1>
          </header>

          {/* Main Reading Surface */}
          <div className="mt-6 min-w-0 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 lg:p-10">
            <LessonMarkdown content={currentLesson.contentMarkdown} />
          </div>

          {physicsSubModules.length > 0 ? (
            <PhysicsSubModuleViewer
              animationKey={resolveAnimationKey(
                currentLesson.moduleNumber,
                null,
                currentLesson.slug
              )}
              courseSlug={data.course?.slug}
              showFourTierExams={isPhysics}
              moduleNumber={currentLesson.moduleNumber}
              moduleTitle={currentLesson.moduleTitle}
              subModules={physicsSubModules}
              moduleQuizAssessmentId={moduleQuizAssessmentId}
              isSignedIn={data.isSignedIn}
            />
          ) : (
            <div className="mt-6">
              <VisualGuidePanel
                animationKey={resolveAnimationKey(
                  currentLesson.moduleNumber,
                  null,
                  currentLesson.slug
                )}
                heading="Interactive Visual Explainer"
                description="Step through an animated diagram of this module's core concept in plain English."
                defaultOpen={false}
              />
            </div>
          )}

          {/* Key Takeaways Card */}
          {currentLesson.keyTakeaways.length > 0 && (
            <div className="mt-6 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-7">
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Key Takeaways
              </h2>
              <ul className="mt-4 space-y-2.5">
                {currentLesson.keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#1E293B]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Practice This Module Callout */}
          {currentLesson.labs.length > 0 && (
            <div className="mt-6 rounded-xl border border-[#DBEAFE] bg-[#EFF4FC] p-5 sm:p-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] text-[#1B3B8C]">
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                      Practice This Module
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                      {currentLesson.labs[0].title}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/labs/${currentLesson.labs[0].slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                >
                  <span>Launch Lab</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {/* Contextual Module Assessment Card (Signed-In Students) */}
          {data.isSignedIn && moduleAssessment && (
            <ModuleAssessmentCard assessment={moduleAssessment} />
          )}

          {/* Guest Preview Notice on Module 1 */}
          {isFreePreview && (
            <div className="mt-6 rounded-xl border border-[#CBD5E1] bg-[#FAF9F6] p-5 sm:p-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      Enjoying Module 1? Sign in to unlock the full course
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      Modules 2 and beyond, saved progress, hands-on lab
                      tracking, and official certificates require a free
                      OrionCampus account.
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/auth/signup?next=${encodeURIComponent(
                      data.nextLesson
                        ? `/course/${data.nextLesson.slug}`
                        : `/course/${currentLesson.slug}`
                    )}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                  >
                    <span>Create Free Account</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/auth/login?next=${encodeURIComponent(`/course/${currentLesson.slug}`)}`}
                    className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Completion & Navigation Bar */}
          <LessonCompletionBar
            lessonId={currentLesson.id}
            lessonSlug={currentLesson.slug}
            courseHref={courseHref}
            courseTitle={courseTitle}
            isSignedIn={data.isSignedIn}
            isCompleted={isCurrentCompleted}
            previousLesson={data.previousLesson}
            nextLesson={data.nextLesson}
            onToggleComplete={handleToggleComplete}
          />
        </article>
      </div>
    </section>
  );
}
