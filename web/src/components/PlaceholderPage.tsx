import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

interface PlaceholderPageProps {
  sectionLabel: string;
  phaseLabel: string;
  title: string;
  description: string;
  plannedItems: string[];
  primaryAction?: {
    href: string;
    label: string;
  };
  secondaryAction?: {
    href: string;
    label: string;
  };
}

export function PlaceholderPage({
  sectionLabel,
  phaseLabel,
  title,
  description,
  plannedItems,
  primaryAction = { href: "/", label: "Back to Home" },
  secondaryAction,
}: PlaceholderPageProps) {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
          {sectionLabel}
        </span>
        <span className="inline-flex items-center rounded-full border border-[#FCD34D] bg-[#FFFBEB] px-3 py-0.5 text-xs font-medium text-[#B45309]">
          {phaseLabel}
        </span>
      </div>

      <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl">
        {title}
      </h1>

      <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
        {description}
      </p>

      <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
          Coming in the next build step
        </h2>
        <p className="mt-2 text-sm text-[#475569]">
          This route is wired into the OrionCampus layout and ready for feature
          development.
        </p>

        <ul className="mt-6 space-y-3">
          {plannedItems.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 text-sm leading-relaxed text-[#0F172A]"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-6">
          <Link
            href={primaryAction.href}
            className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            {primaryAction.href === "/" && (
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{primaryAction.label}</span>
            {primaryAction.href !== "/" && (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
          </Link>

          {secondaryAction && (
            <Link
              href={secondaryAction.href}
              className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
            >
              {secondaryAction.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
