"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  List,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import type { PhaseGroup } from "@/lib/course-data";

interface LessonSidebarProps {
  phases: PhaseGroup[];
  currentSlug: string;
  completedLessonIds: string[];
  totalLessons: number;
  courseHref?: string;
  isSignedIn?: boolean;
}

export function LessonSidebar({
  phases,
  currentSlug,
  completedLessonIds,
  totalLessons,
  courseHref = "/course",
  isSignedIn = true,
}: LessonSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const completedSet = new Set(completedLessonIds);
  const completedCount = completedLessonIds.length;
  const pct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const outlineContent = (
    <div>
      <div className="border-b border-[#E2E8F0] pb-4">
        <div className="flex items-center justify-between text-xs font-medium">
          <Link
            href={courseHref}
            className="text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
          >
            &larr; Course Overview
          </Link>
          <span className="font-mono text-[#475569] tabular-nums">{pct}%</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className={`h-full rounded-full transition-all ${
              pct === 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-[#475569] tabular-nums">
          {completedCount} of {totalLessons} lessons completed
        </p>
      </div>

      <div className="mt-4 space-y-5">
        {phases.map((phase) => (
          <div key={phase.phaseTitle}>
            <p className="px-2 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
              {phase.phaseTitle}
            </p>
            <ul className="mt-2 space-y-1">
              {phase.modules.map((mod) => {
                if (!mod.lesson) return null;
                const isActive = mod.lesson.slug === currentSlug;
                const isDone = completedSet.has(mod.lesson.id);
                const isGuestLocked = !isSignedIn && mod.moduleNumber > 1;

                return (
                  <li key={mod.lesson.id}>
                    <Link
                      href={`/course/${mod.lesson.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-start gap-2.5 rounded-md px-2.5 py-2 text-xs leading-snug transition-colors ${
                        isActive
                          ? "bg-[#EFF4FC] font-semibold text-[#1B3B8C]"
                          : isGuestLocked
                            ? "text-[#64748B] hover:bg-[#FAF9F6] hover:text-[#334155]"
                            : "text-[#334155] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                          aria-hidden="true"
                        />
                      ) : isGuestLocked ? (
                        <Lock
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isActive ? "text-[#1B3B8C]" : "text-[#CBD5E1]"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="mr-1 font-mono text-[10px] text-[#64748B]">
                          M{String(mod.moduleNumber).padStart(2, "0")}
                        </span>
                        {mod.title}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile collapsible drawer */}
      <div className="mb-6 lg:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 text-sm font-medium text-[#0F172A]"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
            <span>
              Course Outline ({completedCount}/{totalLessons})
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#475569] transition-transform ${
              mobileOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {mobileOpen && (
          <div className="mt-2 max-h-[60vh] overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            {outlineContent}
          </div>
        )}
      </div>

      {/* Desktop sticky sidebar (fixed 264px-280px, collapsible) */}
      {desktopCollapsed ? (
        <aside className="hidden w-12 shrink-0 lg:block">
          <div className="sticky top-[92px] flex flex-col items-center rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] py-3">
            <button
              type="button"
              onClick={() => setDesktopCollapsed(false)}
              title="Expand course outline"
              aria-label="Expand course outline"
              className="rounded-md p-2 text-[#1B3B8C] transition-colors hover:bg-[#EFF4FC]"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="mt-2 font-mono text-[10px] font-semibold text-[#64748B] tabular-nums">
              {pct}%
            </span>
          </div>
        </aside>
      ) : (
        <aside className="hidden w-[264px] shrink-0 lg:block xl:w-[280px]">
          <div className="sticky top-[92px] max-h-[calc(100vh-112px)] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
              <span className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Outline
              </span>
              <button
                type="button"
                onClick={() => setDesktopCollapsed(true)}
                title="Collapse course outline"
                aria-label="Collapse course outline"
                className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-[#64748B] transition-colors hover:bg-[#FAF9F6] hover:text-[#0F172A]"
              >
                <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide</span>
              </button>
            </div>
            {outlineContent}
          </div>
        </aside>
      )}
    </>
  );
}
