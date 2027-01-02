"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AdminAuditLogRow } from "@/lib/admin-data";

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  suspend: "Suspended account",
  activate: "Activated account",
  reset_progress: "Reset progress",
  mark_completed: "Marked course complete",
  revoke_completed: "Revoked completion",
  delete_user: "Deleted account",
  update_student_profile: "Updated student profile",
  remove_student_avatar: "Removed student photo",
  admin_course_enroll: "Enrolled student in course",
  admin_course_unenroll: "Unenrolled student from course",
  admin_course_reset: "Reset course progress & exams",
  admin_course_complete: "Completed all course modules",
  admin_reset_evaluation: "Reset course evaluation",
  admin_update_review: "Updated review / complaint",
  admin_delete_review: "Deleted review / complaint",
  cms_create_lesson: "Created lesson",
  cms_update_lesson: "Updated lesson",
  cms_delete_lesson: "Deleted lesson",
  cms_create_topic: "Created topic",
  cms_update_topic: "Updated topic",
  cms_delete_topic: "Deleted topic",
  cms_create_lab: "Created lab",
  cms_update_lab: "Updated lab",
  cms_delete_lab: "Deleted lab",
  admin_create_chat_group: "Created custom chat group",
  admin_update_chat_group: "Updated custom chat group",
  admin_delete_chat_group: "Deleted custom chat group",
  admin_delete_chat_message: "Deleted chat message",
};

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

export function AdminAuditLogTab({ logs }: { logs: AdminAuditLogRow[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((log) => {
      const label = (AUDIT_ACTION_LABELS[log.action] ?? log.action).toLowerCase();
      const reason =
        typeof log.details.reason === "string"
          ? log.details.reason.toLowerCase()
          : "";
      const title =
        typeof log.details.title === "string"
          ? log.details.title.toLowerCase()
          : "";
      return (
        label.includes(q) ||
        log.target_label.toLowerCase().includes(q) ||
        log.admin_label.toLowerCase().includes(q) ||
        reason.includes(q) ||
        title.includes(q)
      );
    });
  }, [logs, query]);

  return (
    <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
            Administrator Audit Log
          </h2>
          <p className="mt-0.5 text-xs text-[#475569]">
            Chronological record of the latest {logs.length} privileged
            actions.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search action, student, or note..."
            aria-label="Search audit log"
            className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
              <th className="px-5 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Performed By</th>
              <th className="px-4 py-3">Details / Note</th>
              <th className="px-5 py-3 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-12 text-center text-sm text-[#475569]"
                >
                  No audit entries match your search.
                </td>
              </tr>
            ) : (
              filtered.map((log) => {
                const reasonText =
                  typeof log.details.reason === "string" &&
                  log.details.reason.trim().length > 0
                    ? log.details.reason.trim()
                    : typeof log.details.slug === "string"
                      ? log.details.slug
                      : null;
                const cmsTarget =
                  typeof log.details.title === "string" &&
                  log.details.title.trim().length > 0
                    ? log.details.title.trim()
                    : null;

                return (
                  <tr key={log.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                      {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#334155]">
                      {log.target_user_id
                        ? log.target_label
                        : cmsTarget || log.target_label}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#475569]">
                      {log.admin_label}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#475569]">
                      {reasonText || "None"}
                    </td>
                    <td
                      className="px-5 py-3.5 text-right font-mono text-xs text-[#475569] tabular-nums"
                      suppressHydrationWarning
                    >
                      {formatDateTime(log.created_at)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
