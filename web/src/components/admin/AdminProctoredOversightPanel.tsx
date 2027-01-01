"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  ShieldAlert,
  X,
} from "lucide-react";
import type { AdminAssessmentSessionRow } from "@/app/api/admin/assessments/sessions/route";

type SessionFilterKey = "flagged" | "course_final" | "all";

interface QuestionReviewItem {
  id: string;
  type: string;
  prompt: string;
  scenario_context: string | null;
  max_marks: number;
  earned_marks: number;
  correct: boolean;
  student_answer: string | number | null;
  feedback: string | null;
  rubric: string | null;
}

interface SessionDetailPayload {
  id: string;
  student_name: string;
  student_email: string;
  course_title: string;
  assessment_title: string;
  assessment_type: string | null;
  passing_percentage: number;
  set_number: number;
  attempt_number: number;
  score_marks: number;
  max_marks: number;
  percentage: number;
  passed: boolean;
  status: string;
  violation_count: number;
  violations: Array<{ type: string; timestamp: string; detail?: string }>;
  admin_reviewed: boolean;
  admin_notes: string | null;
  started_at: string;
  submitted_at: string | null;
  question_reviews: QuestionReviewItem[];
}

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

export function AdminProctoredOversightPanel({
  onMutated,
}: {
  onMutated: () => void;
}) {
  const [filter, setFilter] = useState<SessionFilterKey>("flagged");
  const [sessions, setSessions] = useState<AdminAssessmentSessionRow[]>([]);
  const [flaggedCount, setFlaggedCount] = useState(0);
  const [schemaReady, setSchemaReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);

  const [inspectSessionId, setInspectSessionId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SessionDetailPayload | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [overrideMarks, setOverrideMarks] = useState("");
  const [overrideNotes, setOverrideNotes] = useState("");
  const [savingOverride, setSavingOverride] = useState(false);
  const [overrideFeedback, setOverrideFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadSessions() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/admin/assessments/sessions?filter=${encodeURIComponent(filter)}`,
          { cache: "no-store" }
        );
        const payload = (await res.json()) as {
          schemaReady?: boolean;
          flaggedCount?: number;
          sessions?: AdminAssessmentSessionRow[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setError(payload.error || "Could not load proctored sessions.");
          return;
        }
        setSchemaReady(payload.schemaReady !== false);
        setFlaggedCount(Number(payload.flaggedCount) || 0);
        setSessions(payload.sessions ?? []);
      } catch {
        if (!cancelled) {
          setError("Could not reach the server to load proctored sessions.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadSessions();
    return () => {
      cancelled = true;
    };
  }, [filter, reloadNonce]);

  useEffect(() => {
    if (!inspectSessionId) {
      return;
    }
    let cancelled = false;
    async function loadDetail() {
      setDetailLoading(true);
      setDetailError("");
      setOverrideFeedback(null);
      try {
        const res = await fetch(
          `/api/admin/assessments/sessions/${encodeURIComponent(inspectSessionId!)}`,
          { cache: "no-store" }
        );
        const payload = (await res.json()) as {
          session?: SessionDetailPayload;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !payload.session) {
          setDetailError(payload.error || "Could not load session details.");
          return;
        }
        setDetail(payload.session);
        setOverrideMarks(String(payload.session.score_marks));
        setOverrideNotes(payload.session.admin_notes ?? "");
      } catch {
        if (!cancelled) {
          setDetailError("Could not reach the server to inspect session.");
        }
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    }
    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [inspectSessionId]);

  const filterTabs: Array<{ key: SessionFilterKey; label: string }> = useMemo(
    () => [
      { key: "flagged", label: "Flagged / Violations" },
      { key: "course_final", label: "Course Final Exams" },
      { key: "all", label: "All Sessions" },
    ],
    []
  );

  async function handleSaveOverride(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail) return;
    setOverrideFeedback(null);
    const parsedMarks = Number(overrideMarks);
    if (
      !Number.isFinite(parsedMarks) ||
      parsedMarks < 0 ||
      parsedMarks > detail.max_marks
    ) {
      setOverrideFeedback({
        type: "error",
        message: `Enter marks between 0 and ${detail.max_marks}.`,
      });
      return;
    }

    setSavingOverride(true);
    try {
      const res = await fetch(
        `/api/admin/assessments/sessions/${encodeURIComponent(detail.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            score_marks: parsedMarks,
            admin_notes: overrideNotes.trim() || null,
          }),
        }
      );
      const payload = (await res.json()) as {
        message?: string;
        error?: string;
        session?: {
          score_marks: number;
          percentage: number;
          passed: boolean;
          admin_reviewed: boolean;
          admin_notes: string | null;
        };
      };
      if (!res.ok || !payload.session) {
        setOverrideFeedback({
          type: "error",
          message: payload.error || "Could not update session grade.",
        });
        return;
      }

      setDetail((prev) =>
        prev
          ? {
              ...prev,
              score_marks: payload.session!.score_marks,
              percentage: payload.session!.percentage,
              passed: payload.session!.passed,
              admin_reviewed: payload.session!.admin_reviewed,
              admin_notes: payload.session!.admin_notes,
            }
          : null
      );
      setOverrideFeedback({
        type: "success",
        message: payload.message || "Grade updated and audited.",
      });
      setReloadNonce((n) => n + 1);
      onMutated();
    } catch {
      setOverrideFeedback({
        type: "error",
        message: "Could not reach the server to save grade override.",
      });
    } finally {
      setSavingOverride(false);
    }
  }

  return (
    <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Proctored Exam Oversight
            </h2>
            {flaggedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] tabular-nums">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                {flaggedCount} unreviewed flagged
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Inspect high-violation proctored sessions and Course Final Exam
            submissions, review problem-solving/scenario answers, and adjust
            marks with audit logging.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter proctored sessions"
            className="flex flex-wrap items-center gap-1.5"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                      : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                  }`}
                >
                  {tab.label}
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

      {!schemaReady ? (
        <div className="p-6 text-xs text-[#92400E]">
          Run{" "}
          <code className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 font-mono">
            supabase/migrations/020_weighted_assessment_system.sql
          </code>{" "}
          to activate proctored session oversight.
        </div>
      ) : error ? (
        <div className="p-6 text-xs text-[#92400E]">{error}</div>
      ) : loading ? (
        <div className="flex items-center gap-2 p-8 text-sm text-[#475569]">
          <Loader2 className="h-4 w-4 animate-spin text-[#1B3B8C]" aria-hidden="true" />
          <span>Loading proctored sessions...</span>
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#475569]">
          No proctored assessment sessions match this filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-5 py-3">Student</th>
                <th className="px-4 py-3">Assessment</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Status &amp; Flags</th>
                <th className="px-4 py-3">Reviewed</th>
                <th className="px-5 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF9F6]/70">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F172A]">
                      {s.student_name}
                    </p>
                    <p className="text-xs text-[#64748B]">{s.student_email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {s.assessment_title}
                    </p>
                    <p
                      className="text-[11px] text-[#64748B]"
                      suppressHydrationWarning
                    >
                      {s.course_title} &middot; Set #{s.set_number} &middot;
                      Attempt #{s.attempt_number}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-[#0F172A]">
                      {s.score_marks} / {s.max_marks}
                    </span>{" "}
                    <span className="text-[#64748B]">({s.percentage}%)</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          s.status === "flagged"
                            ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                            : s.passed
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569]"
                        }`}
                      >
                        {s.status.replace(/_/g, " ")}
                      </span>
                      {s.violation_count > 0 && (
                        <span className="inline-flex items-center gap-1 rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E] tabular-nums">
                          {s.violation_count} warning
                          {s.violation_count === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {s.admin_reviewed ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Reviewed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#64748B]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setDetail(null);
                        setDetailError("");
                        setOverrideFeedback(null);
                        setInspectSessionId(s.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1B3B8C] hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect &amp; Grade</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Session Inspection & Grade Override Drawer */}
      {inspectSessionId && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-inspect-title"
          onClick={() => {
            if (!savingOverride) {
              setInspectSessionId(null);
              setDetail(null);
            }
          }}
        >
          <div
            className="flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-[#CBD5E1] bg-[#FAF9F6]"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] bg-[#FFFFFF] px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                  Proctored Session Review
                </p>
                <h3
                  id="session-inspect-title"
                  className="mt-0.5 font-serif text-xl font-semibold text-[#0F172A]"
                >
                  {detail?.assessment_title || "Loading session..."}
                </h3>
                {detail && (
                  <p className="mt-1 text-xs text-[#475569]">
                    {detail.student_name} ({detail.student_email}) &middot;{" "}
                    {detail.course_title}
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={savingOverride}
                onClick={() => {
                  setInspectSessionId(null);
                  setDetail(null);
                }}
                aria-label="Close session inspection"
                className="rounded p-1 text-[#64748B] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {detailLoading ? (
                <div className="flex items-center gap-2 text-sm text-[#475569]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#1B3B8C]" aria-hidden="true" />
                  <span>Loading submission details...</span>
                </div>
              ) : detailError ? (
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
                  {detailError}
                </div>
              ) : detail ? (
                <>
                  {/* Grade Override Form */}
                  <form
                    onSubmit={handleSaveOverride}
                    className="space-y-3 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                      <h4 className="font-serif text-lg font-semibold text-[#0F172A]">
                        Grade Review &amp; Override
                      </h4>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                          detail.passed
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                        }`}
                      >
                        {detail.score_marks} / {detail.max_marks} (
                        {detail.percentage}%)
                      </span>
                    </div>

                    {overrideFeedback && (
                      <div
                        role={
                          overrideFeedback.type === "error" ? "alert" : "status"
                        }
                        className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                          overrideFeedback.type === "success"
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                            : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                        }`}
                      >
                        {overrideFeedback.type === "success" ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                        )}
                        <span>{overrideFeedback.message}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="override-score-marks"
                          className="block text-[11px] font-semibold text-[#0F172A] uppercase"
                        >
                          Adjusted Marks (0–{detail.max_marks})
                        </label>
                        <input
                          id="override-score-marks"
                          type="number"
                          step="0.25"
                          min={0}
                          max={detail.max_marks}
                          value={overrideMarks}
                          onChange={(e) => setOverrideMarks(e.target.value)}
                          className="mt-1 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="override-admin-notes"
                          className="block text-[11px] font-semibold text-[#0F172A] uppercase"
                        >
                          Admin Review Notes
                        </label>
                        <input
                          id="override-admin-notes"
                          type="text"
                          maxLength={1500}
                          value={overrideNotes}
                          onChange={(e) => setOverrideNotes(e.target.value)}
                          placeholder="Reason for grade adjustment or violation clearance"
                          className="mt-1 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-[11px] text-[#64748B]">
                      <span>
                        Pass threshold: {detail.passing_percentage}% &middot;
                        Saving marks session reviewed &amp; writes an audit log.
                      </span>
                      <button
                        type="submit"
                        disabled={savingOverride}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
                      >
                        {savingOverride && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        )}
                        <span>Save Override &amp; Mark Reviewed</span>
                      </button>
                    </div>
                  </form>

                  {/* Violations Log */}
                  <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5">
                    <h4 className="font-serif text-base font-semibold text-[#0F172A]">
                      Proctoring Telemetry ({detail.violation_count} warning
                      {detail.violation_count === 1 ? "" : "s"})
                    </h4>
                    <p
                      className="mt-1 text-[11px] text-[#64748B]"
                      suppressHydrationWarning
                    >
                      Started {formatDateTime(detail.started_at)} &middot;
                      Submitted {formatDateTime(detail.submitted_at)}
                    </p>
                    {detail.violations.length === 0 ? (
                      <p className="mt-3 text-xs text-[#15803D]">
                        No proctoring warnings recorded for this session.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-[#E2E8F0] rounded-lg border border-[#FDE68A] bg-[#FFFBEB]">
                        {detail.violations.map((v, idx) => (
                          <li
                            key={`${v.timestamp}-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs text-[#92400E]"
                          >
                            <span className="font-semibold">
                              {v.type}
                              {v.detail ? `: ${v.detail}` : ""}
                            </span>
                            <span
                              className="font-mono text-[11px]"
                              suppressHydrationWarning
                            >
                              {formatDateTime(v.timestamp)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Per-Question Answer Review */}
                  <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5">
                    <h4 className="font-serif text-base font-semibold text-[#0F172A]">
                      Submitted Answers ({detail.question_reviews.length})
                    </h4>
                    <div className="mt-3 space-y-3">
                      {detail.question_reviews.map((q, idx) => (
                        <div
                          key={q.id}
                          className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#1B3B8C] uppercase">
                              Q{idx + 1} &middot; {q.type.replace(/_/g, " ")}
                            </span>
                            <span
                              className={`font-mono text-[11px] font-semibold tabular-nums ${
                                q.correct ? "text-[#15803D]" : "text-[#B45309]"
                              }`}
                            >
                              {q.earned_marks} / {q.max_marks} marks
                            </span>
                          </div>
                          <p className="mt-1.5 font-medium text-[#0F172A]">
                            {q.prompt}
                          </p>
                          <div className="mt-2 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[#334155]">
                            <span className="font-semibold text-[#64748B]">
                              Student answer:{" "}
                            </span>
                            {q.student_answer !== null &&
                            q.student_answer !== ""
                              ? String(q.student_answer)
                              : "No answer submitted"}
                          </div>
                          {q.feedback && (
                            <p className="mt-1.5 text-[11px] text-[#475569]">
                              {q.feedback}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
