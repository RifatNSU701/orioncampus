"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type { AdminRetakeRequestRow } from "@/app/api/admin/retake-requests/route";
import { AdminProctoredOversightPanel } from "@/components/admin/AdminProctoredOversightPanel";

type QueueFilterKey = "pending" | "approved" | "rejected" | "all";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

interface AdminRetakeRequestsTabProps {
  onMutated: (nextPendingCount?: number) => void;
}

export function AdminRetakeRequestsTab({
  onMutated,
}: AdminRetakeRequestsTabProps) {
  const [filter, setFilter] = useState<QueueFilterKey>("pending");
  const [requests, setRequests] = useState<AdminRetakeRequestRow[]>([]);
  const [schemaReady, setSchemaReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [extraAttemptsMap, setExtraAttemptsMap] = useState<
    Record<string, number>
  >({});
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadQueue() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/retake-requests", {
          cache: "no-store",
        });
        const payload = (await res.json()) as {
          schemaReady?: boolean;
          pendingCount?: number;
          requests?: AdminRetakeRequestRow[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setError(payload.error || "Could not load retake requests.");
          return;
        }
        setSchemaReady(payload.schemaReady !== false);
        setRequests(payload.requests ?? []);
        onMutated(Number(payload.pendingCount) || 0);
      } catch {
        if (!cancelled) {
          setError("Could not reach the server to load retake requests.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadQueue();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadNonce]);

  const counts = useMemo(
    () => ({
      pending: requests.filter((r) => r.status === "pending").length,
      approved: requests.filter((r) => r.status === "approved").length,
      rejected: requests.filter((r) => r.status === "rejected").length,
      all: requests.length,
    }),
    [requests]
  );

  const visibleRequests = useMemo(() => {
    if (filter === "all") return requests;
    return requests.filter((r) => r.status === filter);
  }, [requests, filter]);

  async function handleDecision(
    req: AdminRetakeRequestRow,
    action: "approve" | "reject"
  ) {
    setFeedback(null);
    setBusyId(req.id);
    const extraAttempts = extraAttemptsMap[req.id] ?? 1;
    const adminNote = noteMap[req.id]?.trim() || undefined;

    try {
      const res = await fetch(
        `/api/admin/retake-requests/${encodeURIComponent(req.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            extra_attempts: action === "approve" ? extraAttempts : 0,
            admin_note: adminNote,
          }),
        }
      );

      const payload = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "Could not process retake decision.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message:
          payload.message ||
          (action === "approve"
            ? `Approved +${extraAttempts} extra attempt(s) for ${req.student_name}.`
            : `Rejected retake request from ${req.student_name}.`),
      });
      setReloadNonce((n) => n + 1);
      onMutated();
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to submit decision.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <RotateCcw
                className="h-5 w-5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Extra Retake Requests Queue
              </h2>
              {counts.pending > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#B45309] tabular-nums">
                  {counts.pending} pending
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              Review student applications for extra assessment attempts and
              grant +1 to +3 retakes or reject with notes. All decisions are
              audited.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter retake requests"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                [
                  { key: "pending", label: "Pending", count: counts.pending },
                  { key: "approved", label: "Approved", count: counts.approved },
                  { key: "rejected", label: "Rejected", count: counts.rejected },
                  { key: "all", label: "All", count: counts.all },
                ] as Array<{
                  key: QueueFilterKey;
                  label: string;
                  count: number;
                }>
              ).map((pill) => {
                const active = filter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setFilter(pill.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                        active
                          ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                          : "bg-[#E2E8F0] text-[#334155]"
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Reload</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mx-5 mt-4 flex items-start gap-2 rounded-lg border p-3 text-xs ${
              feedback.type === "success"
                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {!schemaReady ? (
          <div className="p-6 text-xs text-[#92400E]">
            Run{" "}
            <code className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 font-mono">
              supabase/migrations/020_weighted_assessment_system.sql
            </code>{" "}
            to enable the retake request approval queue.
          </div>
        ) : error ? (
          <div className="p-6 text-xs text-[#92400E]">{error}</div>
        ) : loading ? (
          <div className="flex items-center gap-2 p-8 text-sm text-[#475569]">
            <Loader2
              className="h-4 w-4 animate-spin text-[#1B3B8C]"
              aria-hidden="true"
            />
            <span>Loading retake queue...</span>
          </div>
        ) : visibleRequests.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#475569]">
            No retake requests in this status bucket.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {visibleRequests.map((req) => {
              const isBusy = busyId === req.id;
              const selectedExtra = extraAttemptsMap[req.id] ?? 1;
              const draftNote = noteMap[req.id] ?? "";

              return (
                <article key={req.id} className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            req.status === "approved"
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : req.status === "rejected"
                                ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                                : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                          }`}
                        >
                          {req.status === "pending" && (
                            <Clock className="h-3 w-3" aria-hidden="true" />
                          )}
                          {req.status === "approved" && (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          )}
                          {req.status}
                          {req.status === "approved" &&
                            req.extra_attempts_granted > 0 &&
                            ` (+${req.extra_attempts_granted})`}
                        </span>

                        <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                          {req.course_title}
                        </span>
                        <span
                          className="text-[11px] text-[#64748B]"
                          suppressHydrationWarning
                        >
                          {formatDateTime(req.created_at)}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                          {req.assessment_title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#475569] tabular-nums">
                          <span className="font-semibold text-[#0F172A]">
                            {req.student_name}
                          </span>{" "}
                          ({req.student_email}) &middot; Attempts used:{" "}
                          <span className="font-mono font-semibold text-[#0F172A]">
                            {req.used_attempts}
                          </span>{" "}
                          &middot; Best score:{" "}
                          <span className="font-mono font-semibold text-[#0F172A]">
                            {req.best_marks} / {req.max_marks} (
                            {req.best_percentage}%)
                          </span>
                        </p>
                      </div>

                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#334155]">
                        <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
                          Student Reason
                        </p>
                        <p className="mt-1">{req.reason}</p>
                      </div>

                      {req.status !== "pending" && req.admin_note && (
                        <p className="text-xs text-[#475569]">
                          <span className="font-semibold text-[#0F172A]">
                            Admin note:
                          </span>{" "}
                          {req.admin_note}
                        </p>
                      )}
                    </div>

                    {req.status === "pending" && (
                      <div className="w-full shrink-0 space-y-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 lg:w-80">
                        <div>
                          <label
                            htmlFor={`extra-attempts-${req.id}`}
                            className="block text-[10px] font-semibold tracking-wider text-[#475569] uppercase"
                          >
                            Extra Attempts to Grant
                          </label>
                          <select
                            id={`extra-attempts-${req.id}`}
                            value={selectedExtra}
                            disabled={isBusy}
                            onChange={(e) =>
                              setExtraAttemptsMap((prev) => ({
                                ...prev,
                                [req.id]: Number(e.target.value),
                              }))
                            }
                            className="mt-1 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
                          >
                            <option value={1}>+1 extra attempt</option>
                            <option value={2}>+2 extra attempts</option>
                            <option value={3}>+3 extra attempts</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`admin-note-${req.id}`}
                            className="block text-[10px] font-semibold tracking-wider text-[#475569] uppercase"
                          >
                            Optional Admin Note
                          </label>
                          <input
                            id={`admin-note-${req.id}`}
                            type="text"
                            maxLength={1000}
                            value={draftNote}
                            disabled={isBusy}
                            onChange={(e) =>
                              setNoteMap((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            placeholder="Visible to student"
                            className="mt-1 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#0F172A]"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDecision(req, "approve")}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#15803D] px-3 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-60"
                          >
                            {isBusy && (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            <span>Approve +{selectedExtra}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDecision(req, "reject")}
                            className="inline-flex flex-1 items-center justify-center rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Proctored Exam Oversight Panel */}
      <AdminProctoredOversightPanel onMutated={() => onMutated()} />
    </div>
  );
}
