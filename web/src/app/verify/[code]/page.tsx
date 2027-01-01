import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description:
    "Publicly verify an official OrionCampus Course Mastery credential.",
};

interface VerifyRpcPayload {
  valid?: boolean;
  student_name?: string;
  course_title?: string;
  exam_title?: string;
  score_percent?: number;
  issued_at?: string;
  certificate_code?: string;
}

function formatIssuedDate(iso?: string): string {
  if (!iso) return "Unknown";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

async function VerifyContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decodedCode = decodeURIComponent(code).trim().toUpperCase();

  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-8 text-center text-sm text-[#92400E]">
        Certificate verification is temporarily unavailable.
      </div>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_certificate", {
    p_code: decodedCode,
  });

  const payload =
    !error && data && typeof data === "object"
      ? (data as VerifyRpcPayload)
      : { valid: false };

  if (!payload.valid) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-8 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#FDE68A] bg-[#FFFFFF]">
          <AlertCircle className="h-6 w-6 text-[#B45309]" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#0F172A]">
          Certificate ID not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#92400E]">
          We could not match verification code{" "}
          <code className="rounded border border-[#FDE68A] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
            {decodedCode}
          </code>{" "}
          to an issued OrionCampus credential. Check for typos and try again.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
          >
            Back to OrionCampus
          </Link>
        </div>
      </div>
    );
  }

  const isAdminIssued =
    payload.exam_title === "Administrative Credential Issuance";
  const hasNumericScore =
    typeof payload.score_percent === "number" &&
    Number.isFinite(payload.score_percent) &&
    payload.score_percent > 0;
  const displayScore =
    isAdminIssued && !hasNumericScore
      ? "Admin Issued"
      : `${payload.score_percent ?? 0}%`;
  const scoreHeading =
    isAdminIssued && !hasNumericScore
      ? "Issuance Status"
      : "Recorded Score";

  return (
    <div className="rounded-xl border-2 border-[#BBF7D0] bg-[#FFFFFF] p-8 sm:p-10">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4]">
          <CheckCircle2 className="h-7 w-7 text-[#15803D]" aria-hidden="true" />
        </div>

        <span className="mt-4 inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-1 text-xs font-semibold tracking-wider text-[#15803D] uppercase">
          Verified Credential
        </span>

        <h1 className="mt-4 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
          {payload.student_name || "OrionCampus Graduate"}
        </h1>

        <p className="mt-2 text-sm text-[#475569]">
          {isAdminIssued
            ? "Awarded an official credential by OrionCampus Administration for"
            : "Officially completed the required curriculum and assessment standards for"}
        </p>
        <p className="mt-1 font-serif text-xl font-semibold text-[#1B3B8C]">
          {payload.course_title || "OrionCampus Flagship Course"}
        </p>
        {payload.exam_title && (
          <p className="mt-1 text-xs text-[#64748B]">{payload.exam_title}</p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-center">
          <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Verification ID
          </p>
          <p className="mt-1 font-mono text-xs font-semibold text-[#1B3B8C]">
            {payload.certificate_code || decodedCode}
          </p>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-center">
          <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            {scoreHeading}
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#15803D] tabular-nums">
            {displayScore}
          </p>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-center">
          <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Issued Date
          </p>
          <p
            className="mt-1 text-sm font-medium text-[#0F172A]"
            suppressHydrationWarning
          >
            {formatIssuedDate(payload.issued_at)}
          </p>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-[#64748B]">
        This verification page displays only public credential information and
        never exposes private contact details.
      </p>
    </div>
  );
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <Suspense
        fallback={
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
            Verifying certificate ID...
          </div>
        }
      >
        <VerifyContent params={params} />
      </Suspense>
    </section>
  );
}
