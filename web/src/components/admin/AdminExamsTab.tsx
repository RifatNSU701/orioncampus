"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Award, ExternalLink, Search } from "lucide-react";
import type { AdminExamAttemptRow } from "@/lib/admin-data";
import {
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";

type StatusFilter = "all" | "passed" | "certified" | "failed";

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function AdminExamsTab({
  attempts,
}: {
  attempts: AdminExamAttemptRow[];
}) {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((row) => {
      if (courseFilter !== "all" && row.course_slug !== courseFilter) {
        return false;
      }
      if (statusFilter === "passed" && !row.passed) return false;
      if (statusFilter === "certified" && !row.certificate_code) return false;
      if (statusFilter === "failed" && row.passed) return false;
      if (!q) return true;
      return (
        row.student_name.toLowerCase().includes(q) ||
        row.student_email.toLowerCase().includes(q) ||
        row.course_title.toLowerCase().includes(q) ||
        (row.certificate_code ?? "").toLowerCase().includes(q) ||
        (row.exam_slug ?? "").toLowerCase().includes(q)
      );
    });
  }, [attempts, search, courseFilter, statusFilter]);

  const certifiedCount = attempts.filter((a) => Boolean(a.certificate_code)).length;
  const passedCount = attempts.filter((a) => a.passed).length;

  return (
    <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Exams &amp; Certificates Registry
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] tabular-nums">
              {attempts.length} recorded attempts &middot; {passedCount} passed
              &middot; {certifiedCount} verifiable certificates issued
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, email, or code..."
                aria-label="Search exam attempts and certificates"
                className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
              />
            </div>

            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
            >
              <option value="all">All 3 Courses</option>
              <option value={NETWORKING_COURSE_SLUG}>Computer Networking</option>
              <option value={CYBERSECURITY_COURSE_SLUG}>Cybersecurity</option>
              <option value={ISAD_COURSE_SLUG}>
                Information System Analysis and Design
              </option>
            </select>
          </div>

          <div
            role="group"
            aria-label="Filter attempt status"
            className="flex flex-wrap items-center gap-2"
          >
            {(
              [
                { key: "all", label: "All Attempts" },
                { key: "passed", label: "Passed" },
                { key: "certified", label: "Certified" },
                { key: "failed", label: "Not Passed" },
              ] as Array<{ key: StatusFilter; label: string }>
            ).map((opt) => {
              const active = statusFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStatusFilter(opt.key)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                      : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
              <th className="px-5 py-3.5">Student</th>
              <th className="px-4 py-3.5">Course &amp; Exam</th>
              <th className="px-4 py-3.5">Score</th>
              <th className="px-4 py-3.5">Result</th>
              <th className="px-4 py-3.5">Certificate</th>
              <th className="px-5 py-3.5 text-right">Completed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-sm text-[#475569]"
                >
                  No exam attempts match your current filters.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF9F6]/60">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F172A]">
                      {row.student_name}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {row.student_email}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-medium text-[#0F172A]">
                      {row.course_title}
                    </p>
                    <p className="font-mono text-[11px] text-[#64748B]">
                      {row.exam_slug || "course-final"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                    {row.score_percent}%{" "}
                    <span className="font-normal text-[#64748B]">
                      ({row.correct_count}/{row.total_questions})
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        row.passed
                          ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                          : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                      }`}
                    >
                      {row.passed ? "Passed" : "Not Passed"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {row.certificate_code ? (
                      <Link
                        href={`/verify/${encodeURIComponent(row.certificate_code)}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-1 font-mono text-[11px] font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                      >
                        <Award className="h-3 w-3" aria-hidden="true" />
                        <span>{row.certificate_code}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="text-xs text-[#94A3B8]">None</span>
                    )}
                  </td>
                  <td
                    className="px-5 py-3.5 text-right font-mono text-xs text-[#475569] tabular-nums"
                    suppressHydrationWarning
                  >
                    {formatDateTime(row.completed_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
