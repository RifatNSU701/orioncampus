import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { fetchLabDetailData } from "@/lib/labs-data";
import { SubnettingWorkbench } from "@/components/labs/SubnettingWorkbench";
import { PacketFlowSimulator } from "@/components/labs/PacketFlowSimulator";
import { CliTerminalLab } from "@/components/labs/CliTerminalLab";
import { CtfChallengeLab } from "@/components/labs/CtfChallengeLab";
import { ScenarioQuizLab } from "@/components/labs/ScenarioQuizLab";

export const metadata: Metadata = {
  title: "Practice Lab",
  description: "Hands-on Networking practice workbench on OrionCampus.",
};

function LabWorkbenchLoading() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Practice Arena
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading lab workbench...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Preparing the interactive workspace and your saved attempt.
        </p>
      </div>
    </section>
  );
}

async function LabWorkbenchContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchLabDetailData(slug);

  if (!data) {
    notFound();
  }

  const { lab, isSignedIn } = data;
  const initialPassed = lab.attempt?.passed === true;
  const initialBestScore = lab.attempt?.score ?? 0;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav
        aria-label="Lab breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]"
      >
        <Link
          href="/labs"
          className="inline-flex items-center gap-1 font-medium text-[#1B3B8C] hover:text-[#152E6E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Practice Labs</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-mono text-[#334155]">
          Module {lab.moduleNumber}
        </span>
      </nav>

      <header className="mt-4 flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            {lab.phaseTitle}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            {lab.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base">
            {lab.instructionsMarkdown}
          </p>
        </div>

        {lab.lessonSlug && (
          <Link
            href={`/course/${lab.lessonSlug}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
          >
            <BookOpen className="h-4 w-4 text-[#475569]" aria-hidden="true" />
            <span>Open Linked Lesson</span>
          </Link>
        )}
      </header>

      <div className="mt-8">
        {lab.labType === "subnetting" && (
          <SubnettingWorkbench
            labId={lab.id}
            labSlug={lab.slug}
            config={lab.config}
            isSignedIn={isSignedIn}
            initialPassed={initialPassed}
            initialBestScore={initialBestScore}
          />
        )}

        {lab.labType === "packet_flow" && (
          <PacketFlowSimulator
            labId={lab.id}
            labSlug={lab.slug}
            config={lab.config}
            isSignedIn={isSignedIn}
            initialPassed={initialPassed}
            initialBestScore={initialBestScore}
          />
        )}

        {lab.labType === "cli_terminal" && (
          <CliTerminalLab
            labId={lab.id}
            labSlug={lab.slug}
            instructions={lab.instructionsMarkdown}
            config={lab.config}
            isSignedIn={isSignedIn}
            initialPassed={initialPassed}
          />
        )}

        {lab.labType === "ctf" && (
          <CtfChallengeLab
            labId={lab.id}
            labSlug={lab.slug}
            instructions={lab.instructionsMarkdown}
            config={lab.config}
            isSignedIn={isSignedIn}
            initialPassed={initialPassed}
          />
        )}

        {lab.labType === "quiz" && (
          <ScenarioQuizLab
            labId={lab.id}
            labSlug={lab.slug}
            config={lab.config}
            isSignedIn={isSignedIn}
            initialPassed={initialPassed}
            initialBestScore={initialBestScore}
          />
        )}
      </div>
    </section>
  );
}

export default function LabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<LabWorkbenchLoading />}>
      <LabWorkbenchContent params={params} />
    </Suspense>
  );
}
