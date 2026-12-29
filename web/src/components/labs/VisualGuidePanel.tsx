"use client";

import { useState } from "react";
import { ChevronDown, PlayCircle } from "lucide-react";
import { ANIMATION_META, type AnimationKey } from "@/lib/animation-map";
import { VisualConceptAnimator } from "@/components/labs/VisualConceptAnimator";

interface VisualGuidePanelProps {
  animationKey: AnimationKey;
  heading: string;
  description?: string;
  defaultOpen?: boolean;
}

export function VisualGuidePanel({
  animationKey,
  heading,
  description,
  defaultOpen = false,
}: VisualGuidePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const meta = ANIMATION_META[animationKey];

  return (
    <section className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAF9F6] sm:px-6"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
            <PlayCircle className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-lg font-semibold text-[#0F172A] sm:text-xl">
                {heading}
              </h2>
              <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] font-medium text-[#475569] uppercase">
                {meta.badge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#475569]">
              {description || meta.subtitle}
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[#475569] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-[#E2E8F0] bg-[#FAF9F6]/60 p-4 sm:p-6">
          <VisualConceptAnimator animationKey={animationKey} />
        </div>
      )}
    </section>
  );
}
