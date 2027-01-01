import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ClipboardList, Target } from "lucide-react";
import { fetchLabsHubData } from "@/lib/labs-data";
import { LabsHubClient } from "@/components/LabsHubClient";

export const metadata: Metadata = {
  title: "Practice Labs",
  description:
    "Interactive subnetting, packet flow, CLI terminal, CTF, and scenario quiz labs.",
};

function LabsLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Practice Arena
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading practice labs...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Fetching interactive simulators, challenges, and your saved scores.
        </p>
      </div>
    </section>
  );
}

async function LabsHubContent() {
  const data = await fetchLabsHubData();

  if (data.error) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Practice Labs are not ready yet
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#92400E]">
                {data.error}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Practice Arena
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Interactive Practice Labs
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Hands-on Networking, Cybersecurity, and Systems Analysis &amp; Design
          workbenches: practice subnetting, packet forensics, security audits,
          CPM/PERT scheduling, feasibility math, UML/SRS checks, and scenario
          quizzes.
        </p>
      </header>

      {/* Signed-in Summary Stats & Lab Mastery Progress Bar */}
      {data.isSignedIn ? (
        <div className="mt-8 space-y-4">
          <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
              <span className="text-[#475569] uppercase tracking-wider font-semibold">
                Lab Mastery Progress
              </span>
              <span className="font-mono text-[#0F172A] tabular-nums">
                {data.stats.passedCount} of {data.stats.totalLabs} Labs Passed
                {data.stats.totalLabs > 0
                  ? ` (${Math.round((data.stats.passedCount / data.stats.totalLabs) * 100)}%)`
                  : ""}
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full transition-all ${
                  data.stats.totalLabs > 0 &&
                  data.stats.passedCount >= data.stats.totalLabs
                    ? "bg-[#15803D]"
                    : "bg-[#1B3B8C]"
                }`}
                style={{
                  width: `${
                    data.stats.totalLabs > 0
                      ? Math.round(
                          (data.stats.passedCount / data.stats.totalLabs) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium tracking-wide text-[#475569] uppercase">
                  Labs Passed
                </p>
                <CheckCircle2
                  className="h-4 w-4 text-[#15803D]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                {data.stats.passedCount} / {data.stats.totalLabs}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium tracking-wide text-[#475569] uppercase">
                  Average Score
                </p>
                <Target className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                {data.stats.averageScore}%
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium tracking-wide text-[#475569] uppercase">
                  Total Attempts
                </p>
                <ClipboardList
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                {data.stats.totalAttempts}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DBEAFE] bg-[#EFF4FC] p-5 text-sm text-[#1E3A8A]">
          <span>
            You can try every simulator freely. Sign in to verify challenge
            flags and save your lab scores.
          </span>
          <Link
            href="/auth/login?next=/labs"
            className="rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            Sign In to Save Scores
          </Link>
        </div>
      )}

      <section className="mt-10">
        {data.labs.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
            No practice labs have been seeded yet. Run{" "}
            <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
              supabase/migrations/004_modules_1_to_12_full.sql
            </code>{" "}
            and{" "}
            <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
              005_modules_13_to_23_full.sql
            </code>{" "}
            in Supabase.
          </div>
        ) : (
          <LabsHubClient labs={data.labs} isSignedIn={data.isSignedIn} />
        )}
      </section>
    </div>
  );
}

export default function LabsPage() {
  return (
    <Suspense fallback={<LabsLoadingState />}>
      <LabsHubContent />
    </Suspense>
  );
}
