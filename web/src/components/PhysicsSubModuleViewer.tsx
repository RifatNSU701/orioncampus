"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Loader2,
  Sigma,
} from "lucide-react";
import type { AnimationKey } from "@/lib/animation-map";
import { AI_COURSE_SLUG, PHYSICS_COURSE_SLUG } from "@/lib/course-constants";
import { VisualConceptAnimator } from "@/components/labs/VisualConceptAnimator";
import { InlineMathText, LessonMarkdown } from "@/components/LessonMarkdown";
import { getSubModuleSimulations } from "@/components/physics-sims/registry";
import { getAISimulations } from "@/components/ai-sims/registry";

export interface PhysicsSubModuleItem {
  id: string;
  orderIndex: number;
  slug: string;
  code: string;
  title: string;
  summary: string;
  contentMarkdown: string;
  formulasMarkdown: string;
  realLifeExample: string;
  estimatedMinutes: number;
  completed: boolean;
  examAssessmentId: string | null;
}

interface PhysicsSubModuleViewerProps {
  animationKey: AnimationKey;
  courseSlug?: string;
  showFourTierExams?: boolean;
  moduleNumber: number;
  moduleTitle: string;
  subModules: PhysicsSubModuleItem[];
  moduleQuizAssessmentId: string | null;
  isSignedIn: boolean;
}

export function PhysicsSubModuleViewer({
  animationKey,
  courseSlug = PHYSICS_COURSE_SLUG,
  showFourTierExams = true,
  moduleNumber,
  moduleTitle,
  subModules,
  moduleQuizAssessmentId,
  isSignedIn,
}: PhysicsSubModuleViewerProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const s of subModules) map[s.id] = s.completed;
    return map;
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [startingExamId, setStartingExamId] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState("");

  const active = subModules[activeIndex] ?? subModules[0];
  if (!active) return null;

  const isCompleted = Boolean(completedMap[active.id]);
  const completedCount = subModules.filter((s) => completedMap[s.id]).length;
  const isAiCourse = courseSlug === AI_COURSE_SLUG;
  const subModuleSims = isAiCourse
    ? getAISimulations(active.code)
    : getSubModuleSimulations(active.code);
  const hasSubModuleSims = subModuleSims.length > 0;
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < subModules.length - 1;

  async function handleToggleComplete(subId: string, nextVal: boolean) {
    if (!isSignedIn) {
      router.push(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setSavingId(subId);
    setFeedbackError("");
    try {
      const res = await fetch("/api/sub-modules/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sub_module_id: subId, completed: nextVal }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedbackError(data.error || "Could not update progress.");
        return;
      }
      setCompletedMap((prev) => ({ ...prev, [subId]: nextVal }));
      router.refresh();
    } catch {
      setFeedbackError("Network error while saving progress.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleStartAssessment(assessmentId: string | null) {
    if (!isSignedIn) {
      router.push(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!assessmentId) {
      setFeedbackError(
        "This assessment has not been seeded yet. Run scripts/seed-physics-assessments.mjs in Supabase."
      );
      return;
    }
    setStartingExamId(assessmentId);
    setFeedbackError("");
    try {
      const res = await fetch("/api/assessments/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessment_id: assessmentId }),
      });
      const data = (await res.json()) as { sessionId?: string; error?: string };
      if (!res.ok || !data.sessionId) {
        setFeedbackError(data.error || "Could not launch assessment.");
        return;
      }
      router.push(`/exam/session/${data.sessionId}`);
    } catch {
      setFeedbackError("Network error while launching assessment.");
    } finally {
      setStartingExamId(null);
    }
  }

  return (
    <div className="mt-8 w-full min-w-0 space-y-6">
      {/* Sub-Module Selector Tabs (1.1 - 1.4 etc.) */}
      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-7 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
              Module {String(moduleNumber).padStart(2, "0")} Sub-Modules
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-semibold text-[#0F172A]">
              {moduleTitle}
            </h2>
          </div>
          <span className="rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1 font-mono text-xs font-semibold text-[#334155]">
            {completedCount} / {subModules.length} Complete
          </span>
        </div>

        <div
          className="mt-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Sub-module lessons"
        >
          {subModules.map((sm, idx) => {
            const selected = idx === activeIndex;
            const done = Boolean(completedMap[sm.id]);
            return (
              <button
                key={sm.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveIndex(idx);
                  setFeedbackError("");
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selected
                    ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                    : done
                      ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
                      : "border-[#E2E8F0] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                }`}
              >
                {done && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{sm.code}</span>
              </button>
            );
          })}
        </div>

        {/* Active Sub-Module Content */}
        <div className="mt-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 font-mono font-semibold text-[#1B3B8C]">
                Sub-Module {active.code}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                About {active.estimatedMinutes} min
              </span>
            </div>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A]">
              <InlineMathText content={active.title} />
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              <InlineMathText content={active.summary} />
            </p>
          </div>

          {/* Interactive Scientific Simulations (or fallback to module visualizer) */}
          <section
            aria-label="Interactive scientific simulations"
            className="min-w-0 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                  {isAiCourse
                    ? "Interactive AI Simulations"
                    : "Interactive Scientific Simulations"}
                </p>
                <p className="text-xs text-[#64748B]">
                  {hasSubModuleSims
                    ? `${subModuleSims.length} dedicated simulation${subModuleSims.length === 1 ? "" : "s"} for Sub-Module ${active.code} — adjust sliders or slow down playback to trace every variable.`
                    : "Explore the module-level interactive visualizer while working through this sub-module."}
                </p>
              </div>
            </div>

            {hasSubModuleSims ? (
              <div className="space-y-5">
                {subModuleSims.map(({ id, Component }) => (
                  <Component key={id} />
                ))}
              </div>
            ) : (
              <VisualConceptAnimator animationKey={animationKey} />
            )}
          </section>

          {/* Real-Life Scientific Context Callout */}
          {active.realLifeExample && (
            <aside className="min-w-0 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Real-Life Scientific Context</span>
              </div>
              <div className="mt-2 min-w-0 text-sm leading-relaxed text-[#0F172A] [&_.lesson-prose>p]:my-1.5 [&_.lesson-prose>p]:text-sm [&_.lesson-prose>p]:leading-relaxed [&_.lesson-prose>p]:text-[#0F172A]">
                <LessonMarkdown content={active.realLifeExample} />
              </div>
            </aside>
          )}

          {/* Full Lesson Markdown */}
          {active.contentMarkdown ? (
            <div className="min-w-0 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6]/60 p-5 sm:p-6 lg:p-8">
              <LessonMarkdown content={active.contentMarkdown} />
            </div>
          ) : (
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]">
              Detailed lesson text is ready in the course seed scripts. Run the corresponding content seeders to populate this sub-module.
            </div>
          )}

          {/* Key Formulas & Constants Reference Box */}
          {active.formulasMarkdown && (
            <div className="min-w-0 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-5 sm:p-6">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
                <Sigma className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Key Formulas &amp; Constants</span>
              </div>
              <LessonMarkdown content={active.formulasMarkdown} />
            </div>
          )}

          {feedbackError && (
            <p className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs font-medium text-[#92400E]">
              {feedbackError}
            </p>
          )}

          {/* Sub-Module Action Bar */}
          <div className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={savingId === active.id}
              onClick={() => void handleToggleComplete(active.id, !isCompleted)}
              className={`inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                isCompleted
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#FAF9F6]"
              }`}
            >
              {savingId === active.id ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isCompleted
                  ? `Sub-Module ${active.code} Completed`
                  : "Mark Sub-Module Complete"}
              </span>
            </button>

            {showFourTierExams ? (
              <button
                type="button"
                disabled={startingExamId === active.examAssessmentId}
                onClick={() => void handleStartAssessment(active.examAssessmentId)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
              >
                {startingExamId === active.examAssessmentId ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Take Sub-Module Exam (10 Short Qs &middot; 20 Marks &middot; 15 Mins)</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => {
                    setActiveIndex((idx) => Math.max(0, idx - 1));
                    setFeedbackError("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#FAF9F6] disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Prev Sub-Module</span>
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => {
                    setActiveIndex((idx) =>
                      Math.min(subModules.length - 1, idx + 1)
                    );
                    setFeedbackError("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-40"
                >
                  <span>Next Sub-Module</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          {showFourTierExams && (hasPrev || hasNext) && (
            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => {
                  setActiveIndex((idx) => Math.max(0, idx - 1));
                  setFeedbackError("");
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => {
                  setActiveIndex((idx) =>
                    Math.min(subModules.length - 1, idx + 1)
                  );
                  setFeedbackError("");
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. Module Quiz Launch Card (4-tier courses only; Standard 3-Tier uses ModuleAssessmentCard) */}
      {showFourTierExams && (
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
              Chapter Assessment Quiz
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold text-[#0F172A]">
              Module {String(moduleNumber).padStart(2, "0")} Quiz: {moduleTitle}
            </h3>
            <p className="mt-1 text-sm text-[#475569]">
              10 MCQs + 3 Math Problems &middot; 25 Marks &middot; 25 Mins &middot; 60% pass threshold
            </p>
          </div>
          <button
            type="button"
            disabled={startingExamId === moduleQuizAssessmentId}
            onClick={() => void handleStartAssessment(moduleQuizAssessmentId)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
          >
            {startingExamId === moduleQuizAssessmentId ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Start Module Quiz</span>
          </button>
        </div>
      </section>
      )}
    </div>
  );
}
