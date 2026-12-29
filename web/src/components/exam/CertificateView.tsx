"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Printer } from "lucide-react";

interface CertificateViewProps {
  studentName: string;
  courseTitle: string;
  scorePercent: number;
  issuedAt: string;
  certificateCode: string;
}

function formatIssuedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Issued";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function CertificateView({
  studentName,
  courseTitle,
  scorePercent,
  issuedAt,
  certificateCode,
}: CertificateViewProps) {
  const [copied, setCopied] = useState(false);

  const verifyPath = `/verify/${encodeURIComponent(certificateCode)}`;

  async function handleCopyLink() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${verifyPath}`
        : verifyPath;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="certificate-print-shell mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
        <div>
          <p className="text-sm font-semibold text-[#0F172A]">
            Official OrionCampus Credential
          </p>
          <p className="text-xs text-[#475569]">
            Print in A4 Landscape or share the public verification link below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
            )}
            <span>{copied ? "Link Copied" : "Copy Verification Link"}</span>
          </button>

          <Link
            href={verifyPath}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#1B3B8C] transition-colors hover:bg-[#EFF4FC]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public Verify Page</span>
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Institutional A4 Landscape Certificate Sheet */}
      <article className="certificate-sheet rounded-lg border-[6px] border-[#1B3B8C] bg-[#FAF9F6] p-3 sm:p-5">
        <div className="flex h-full flex-col justify-between border-2 border-[#0F172A] bg-[#FAF9F6] px-6 py-10 text-center sm:px-14 sm:py-14">
          {/* Top Logo & Header */}
          <div>
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo.png"
                alt="OrionCampus"
                className="h-14 w-auto object-contain sm:h-16"
              />
            </div>

            <p className="mt-5 text-[11px] font-semibold tracking-[0.26em] text-[#1B3B8C] uppercase sm:text-xs">
              OrionCampus Academic Board
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-[0.06em] text-[#0F172A] uppercase sm:text-5xl">
              Certificate of Mastery
            </h1>
            <div className="mx-auto mt-5 h-px w-28 bg-[#1B3B8C]" />
          </div>

          {/* Recipient & Course */}
          <div className="my-8 sm:my-10">
            <p className="text-xs tracking-[0.14em] text-[#475569] uppercase">
              This certifies that
            </p>
            <p className="mt-4 font-serif text-3xl font-semibold text-[#0F172A] sm:text-5xl">
              {studentName}
            </p>
            <div className="mx-auto mt-3 h-px w-64 max-w-full bg-[#CBD5E1]" />

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#334155] sm:text-base">
              has completed the curriculum and passed the proctored-format
              server-graded final examination for
            </p>
            <p className="mt-3 font-serif text-xl font-semibold text-[#1B3B8C] sm:text-2xl">
              {courseTitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-[#334155] sm:text-sm">
              <span className="tabular-nums">
                Final Exam Score:{" "}
                <strong className="font-mono font-semibold text-[#15803D]">
                  {scorePercent}%
                </strong>
              </span>
              <span className="text-[#CBD5E1]" aria-hidden="true">
                |
              </span>
              <span suppressHydrationWarning>
                Issued:{" "}
                <strong className="font-medium text-[#0F172A]">
                  {formatIssuedDate(issuedAt)}
                </strong>
              </span>
            </div>
          </div>

          {/* Bottom Signatures & Verification ID */}
          <div className="grid grid-cols-1 items-end gap-8 border-t border-[#E2E8F0] pt-7 sm:grid-cols-2">
            <div className="text-center sm:text-left">
              <div className="mx-auto w-56 border-b border-[#0F172A] pb-1.5 sm:mx-0">
                <p className="font-serif text-lg font-medium italic text-[#0F172A]">
                  OrionCampus Academic Board
                </p>
              </div>
              <p className="mt-1.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Founder &amp; Director
              </p>
            </div>

            <div className="text-center sm:text-right">
              <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Verification ID
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#1B3B8C]">
                {certificateCode}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#475569]">
                Verify at /verify/{certificateCode}
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
