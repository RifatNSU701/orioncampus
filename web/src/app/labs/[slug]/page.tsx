import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Compass } from "lucide-react";
import { fetchLabDetailData } from "@/lib/labs-data";
import { resolveAnimationKey } from "@/lib/animation-map";
import { VisualGuidePanel } from "@/components/labs/VisualGuidePanel";
import { SubnettingWorkbench } from "@/components/labs/SubnettingWorkbench";
import { PacketFlowSimulator } from "@/components/labs/PacketFlowSimulator";
import { CliTerminalLab } from "@/components/labs/CliTerminalLab";
import { CtfChallengeLab } from "@/components/labs/CtfChallengeLab";
import { ScenarioQuizLab } from "@/components/labs/ScenarioQuizLab";

export const metadata: Metadata = {
  title: "Practice Lab",
  description:
    "Hands-on Networking and Cybersecurity practice workbench on OrionCampus.",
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

function buildLabGuidanceText(labType: string): string {
  switch (labType) {
    case "subnetting":
      return "Start in the Visual Explorer to see how network and host bits shift as you slide the prefix length, then switch to the Graded Drill and score 80% or higher to pass.";
    case "packet_flow":
      return "Step through every stage of the live walkthrough to see what each header or handshake adds, then complete the short concept check below to save your score.";
    case "cli_terminal":
      return "Run each diagnostic command in the checklist inside the simulated console. Once all checks are complete, assemble the flag pattern from the evidence you found and verify it on the server.";
    case "ctf":
      return "Read the evidence table carefully, test your fix or root-cause diagnosis with the interactive checker, open progressive hints if you get stuck, and submit your flag for server-side verification.";
    default:
      return "Read each plain-English scenario carefully, choose the best step-by-step fix, review the explanation after every question, and score 80% or higher to pass.";
  }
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
  const rawAnimType =
    typeof lab.config.animation_type === "string"
      ? lab.config.animation_type
      : null;
  // Pass lab.slug so Cybersecurity M01-M64 labs map to their exact Class 1-4 diagrams
  // (preferring the Cybersecurity key unless the lab explicitly chose an animation).
  const animationKey = resolveAnimationKey(
    lab.moduleNumber,
    rawAnimType,
    lab.slug
  );
  const expandVisualByDefault =
    lab.labType === "subnetting" || lab.labType === "packet_flow";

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
        <span>{lab.sectorTitle}</span>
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

      <div className="mt-6 space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-4 sm:px-5">
          <Compass
            className="mt-0.5 h-5 w-5 shrink-0 text-[#1B3B8C]"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
              Step-by-Step Lab Guidance
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#1E293B]">
              {buildLabGuidanceText(lab.labType)}
            </p>
          </div>
        </div>

        <VisualGuidePanel
          animationKey={animationKey}
          heading="Visual Guide: Watch How It Works"
          defaultOpen={expandVisualByDefault}
        />
      </div>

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
