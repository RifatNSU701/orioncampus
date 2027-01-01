"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Printer } from "lucide-react";

interface CertificateViewProps {
  studentName: string;
  courseTitle: string;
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

const SEAL_TICK_ANGLES = Array.from({ length: 36 }, (_, i) => i * 10);

function OfficialOrionCampusSeal() {
  return (
    <div
      className="relative h-[104px] w-[104px] shrink-0 select-none"
      style={{
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
      aria-label="Official OrionCampus Academic Seal"
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <path
            id="orion-seal-text-circle"
            d="M 60,60 m -41.5,0 a 41.5,41.5 0 1,1 83,0 a 41.5,41.5 0 1,1 -83,0"
          />
        </defs>

        {/* Outer background & concentric hairline borders */}
        <circle
          cx="60"
          cy="60"
          r="58"
          fill="#FAF9F6"
          stroke="#1B3B8C"
          strokeWidth="1.6"
        />
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="#0F172A"
          strokeWidth="0.7"
        />

        {/* Subtle geometric perimeter tick marks */}
        {SEAL_TICK_ANGLES.map((angle) => {
          const isMajor = angle % 30 === 0;
          const rOuter = 54;
          const rInner = isMajor ? 49.5 : 51.5;
          const rad = (angle * Math.PI) / 180;
          const x1 = 60 + rInner * Math.cos(rad);
          const y1 = 60 + rInner * Math.sin(rad);
          const x2 = 60 + rOuter * Math.cos(rad);
          const y2 = 60 + rOuter * Math.sin(rad);
          return (
            <line
              key={angle}
              x1={x1.toFixed(2)}
              y1={y1.toFixed(2)}
              x2={x2.toFixed(2)}
              y2={y2.toFixed(2)}
              stroke={isMajor ? "#1B3B8C" : "#64748B"}
              strokeWidth={isMajor ? "0.9" : "0.5"}
            />
          );
        })}

        {/* Circular curved institutional inscription */}
        <text
          fill="#0F172A"
          fontSize="5.8"
          fontWeight="700"
          letterSpacing="1.15"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          <textPath
            href="#orion-seal-text-circle"
            startOffset="50%"
            textAnchor="middle"
          >
            ORIONCAMPUS · OFFICIAL ACADEMIC SEAL · VERIFIED ·
          </textPath>
        </text>

        {/* Inner double ring framing the emblem */}
        <circle
          cx="60"
          cy="60"
          r="33.5"
          fill="none"
          stroke="#1B3B8C"
          strokeWidth="1.2"
        />
        <circle
          cx="60"
          cy="60"
          r="30.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="0.6"
        />
      </svg>

      {/* Official /logo.png emblem centered inside the seal */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt="OrionCampus Emblem"
          className="h-11 w-11 rounded-full object-contain"
        />
      </div>
    </div>
  );
}

export function CertificateView({
  studentName,
  courseTitle,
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
              Certificate of Completion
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
              has completed the required curriculum and satisfied all assessment
              standards for
            </p>
            <p className="mt-3 font-serif text-xl font-semibold text-[#1B3B8C] sm:text-2xl">
              {courseTitle}
            </p>

            <div className="mt-6 flex items-center justify-center text-xs text-[#334155] sm:text-sm">
              <span suppressHydrationWarning>
                Issued:{" "}
                <strong className="font-medium text-[#0F172A]">
                  {formatIssuedDate(issuedAt)}
                </strong>
              </span>
            </div>
          </div>

          {/* Bottom Official Seal & Verification ID */}
          <div className="grid grid-cols-1 items-center gap-8 border-t border-[#E2E8F0] pt-7 sm:grid-cols-2">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-4 sm:text-left">
              <OfficialOrionCampusSeal />
              <div className="text-center sm:text-left">
                <div className="border-b border-[#0F172A] pb-1">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-[#0F172A] uppercase">
                    OrionCampus Academic Board
                  </p>
                </div>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-[#64748B] uppercase">
                  Official Seal &amp; Authority
                </p>
              </div>
            </div>

            <div className="text-center sm:text-right">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#64748B] uppercase">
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
