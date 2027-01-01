"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Lock,
  MessageSquare,
  Save,
  Star,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";

interface CourseMetric {
  course_id: string;
  course_slug: string;
  course_title: string;
  modules_total: number;
  labs_total: number;
  enrollment_count: number;
  active_learner_count: number;
  avg_module_completion_pct: number;
  avg_lab_completion_pct: number;
  exam_pass_count: number;
  avg_star_rating: number;
  review_count: number;
  open_complaint_count: number;
  eval_count: number;
  avg_eval_clarity: number;
  avg_eval_labs: number;
  avg_eval_structure: number;
  avg_eval_overall: number;
}

interface DailySignup {
  date: string;
  label: string;
  count: number;
}

interface ReviewItem {
  id: string;
  course_id: string;
  course_slug: string;
  course_title: string;
  user_id: string;
  student_name: string;
  student_email: string;
  rating: number;
  feedback_type: "review" | "complaint";
  title: string | null;
  comment: string;
  admin_status: "open" | "reviewed" | "resolved";
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

interface EvaluationItem {
  id: string;
  course_id: string;
  course_slug: string;
  course_title: string;
  user_id: string;
  student_name: string;
  student_email: string;
  clarity_rating: number;
  labs_rating: number;
  structure_rating: number;
  overall_rating: number;
  strengths: string | null;
  improvements: string | null;
  submitted_at: string;
}

interface AnalyticsPayload {
  schemaReady: boolean;
  highlights: {
    mostPopularCourse: {
      title: string;
      enrollments: number;
      activeLearners: number;
    } | null;
    highestEnrollmentCount: number;
    highestRatedCourse: {
      title: string;
      rating: number;
      reviewCount: number;
    } | null;
    averageCompletionRate: number;
    openComplaintsCount: number;
    totalEnrollments: number;
    totalReviews: number;
    totalEvaluations: number;
  };
  courseMetrics: CourseMetric[];
  dailySignups: DailySignup[];
  reviewsAndComplaints: ReviewItem[];
  evaluations: EvaluationItem[];
}

function shortCourseLabel(title: string): string {
  if (title.includes("Networking")) return "Networking";
  if (title.includes("Cybersecurity")) return "Cybersecurity";
  if (title.includes("Analysis")) return "ISAD";
  return title.slice(0, 14);
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function AdminAnalyticsTab({
  onMutated,
}: {
  onMutated?: () => void;
}) {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [courseFilter, setCourseFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | "review" | "complaint" | "evaluation"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "open" | "reviewed" | "resolved"
  >("all");

  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<
    Record<string, "open" | "reviewed" | "resolved">
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/analytics", { cache: "no-store" });
        const payload = (await res.json()) as AnalyticsPayload & {
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setError(payload.error || "Could not load analytics.");
          return;
        }
        setData(payload);
        const notes: Record<string, string> = {};
        const statuses: Record<string, "open" | "reviewed" | "resolved"> = {};
        for (const row of payload.reviewsAndComplaints ?? []) {
          notes[row.id] = row.admin_note ?? "";
          statuses[row.id] = row.admin_status;
        }
        setNoteDrafts(notes);
        setStatusDrafts(statuses);
      } catch {
        if (!cancelled) {
          setError("Could not reach the server to load analytics.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function reloadAnalytics() {
    const res = await fetch("/api/admin/analytics", { cache: "no-store" });
    const payload = (await res.json()) as AnalyticsPayload;
    if (res.ok) {
      setData(payload);
      const notes: Record<string, string> = {};
      const statuses: Record<string, "open" | "reviewed" | "resolved"> = {};
      for (const row of payload.reviewsAndComplaints ?? []) {
        notes[row.id] = row.admin_note ?? "";
        statuses[row.id] = row.admin_status;
      }
      setNoteDrafts(notes);
      setStatusDrafts(statuses);
    }
  }

  async function handleSaveReview(row: ReviewItem) {
    setFeedback(null);
    setBusyId(row.id);
    try {
      const res = await fetch(
        `/api/admin/reviews/${encodeURIComponent(row.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            admin_status: statusDrafts[row.id] ?? row.admin_status,
            admin_note: noteDrafts[row.id] ?? "",
          }),
        }
      );
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "Could not update feedback record.",
        });
        return;
      }
      await reloadAnalytics();
      onMutated?.();
      setFeedback({
        type: "success",
        message: "Review status and admin note saved.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteReview(id: string) {
    setFeedback(null);
    setBusyId(id);
    setDeleteConfirmId(null);
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "Could not delete record.",
        });
        return;
      }
      await reloadAnalytics();
      onMutated?.();
      setFeedback({ type: "success", message: "Feedback record deleted." });
    } catch {
      setFeedback({ type: "error", message: "Could not reach the server." });
    } finally {
      setBusyId(null);
    }
  }

  const filteredReviews = useMemo(() => {
    if (!data) return [];
    if (categoryFilter === "evaluation") return [];
    return data.reviewsAndComplaints.filter((row) => {
      if (courseFilter !== "all" && row.course_id !== courseFilter) return false;
      if (
        (categoryFilter === "review" || categoryFilter === "complaint") &&
        row.feedback_type !== categoryFilter
      ) {
        return false;
      }
      if (statusFilter !== "all" && row.admin_status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [data, courseFilter, categoryFilter, statusFilter]);

  const filteredEvaluations = useMemo(() => {
    if (!data) return [];
    if (categoryFilter === "review" || categoryFilter === "complaint") {
      return [];
    }
    return data.evaluations.filter((row) => {
      if (courseFilter !== "all" && row.course_id !== courseFilter) return false;
      return true;
    });
  }, [data, courseFilter, categoryFilter]);

  if (loading) {
    return (
      <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
        Loading analytics, ratings, and feedback inbox...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
        {error || "Analytics data is unavailable right now."}
      </div>
    );
  }

  const maxEnrollmentOrActive = Math.max(
    1,
    ...data.courseMetrics.flatMap((c) => [
      c.enrollment_count,
      c.active_learner_count,
    ])
  );
  const maxDailySignup = Math.max(
    1,
    ...data.dailySignups.map((d) => d.count)
  );
  const trendW = 540;
  const trendH = 180;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const innerW = trendW - padL - padR;
  const innerH = trendH - padT - padB;
  const trendPoints = data.dailySignups.map((d, idx) => {
    const x = padL + (idx / Math.max(1, data.dailySignups.length - 1)) * innerW;
    const y = padT + innerH - (d.count / maxDailySignup) * innerH;
    return { ...d, x, y };
  });
  const linePath = trendPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    trendPoints.length > 0
      ? `${linePath} L ${trendPoints[trendPoints.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${trendPoints[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : "";

  return (
    <div className="space-y-6">
      {!data.schemaReady && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span>
            Run{" "}
            <code className="rounded bg-[#FEF3C7] px-1 py-0.5 font-mono">
              supabase/migrations/019_enrollments_reviews_and_evaluations.sql
            </code>{" "}
            in Supabase to populate enrollment counts, reviews, complaints, and
            pre-final evaluations.
          </span>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-lg border p-3.5 text-sm ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Top Executive KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
            <span>Most Popular Course</span>
            <TrendingUp className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-xl font-semibold text-[#0F172A]">
            {data.highlights.mostPopularCourse
              ? shortCourseLabel(data.highlights.mostPopularCourse.title)
              : "--"}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {data.highlights.mostPopularCourse
              ? `${data.highlights.mostPopularCourse.enrollments} enrolled · ${data.highlights.mostPopularCourse.activeLearners} active`
              : "No enrollments yet"}
          </p>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
            <span>Highest Enrollment</span>
            <Users className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
            {data.highlights.highestEnrollmentCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {data.highlights.totalEnrollments} total enrollments &middot;{" "}
            {data.highlights.averageCompletionRate}% avg completion
          </p>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
            <span>Highest Rated Course</span>
            <Award className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-xl font-semibold text-[#0F172A]">
            {data.highlights.highestRatedCourse
              ? `${shortCourseLabel(data.highlights.highestRatedCourse.title)} (${data.highlights.highestRatedCourse.rating.toFixed(1)})`
              : "No Ratings"}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {data.highlights.totalReviews} public reviews &middot;{" "}
            {data.highlights.totalEvaluations} evaluations
          </p>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
            <span>Open Complaints</span>
            <AlertCircle
              className={`h-4 w-4 ${
                data.highlights.openComplaintsCount > 0
                  ? "text-[#B45309]"
                  : "text-[#15803D]"
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
            {data.highlights.openComplaintsCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {data.highlights.openComplaintsCount > 0
              ? "Awaiting admin review"
              : "All complaints addressed"}
          </p>
        </div>
      </div>

      {/* 4 Cobalt & Academic Pure SVG Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 1: Enrollments & Active Learners by Course */}
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                Enrollments &amp; Active Learners by Course
              </h3>
              <p className="text-xs text-[#64748B]">
                Enrolled count vs. learners with recorded lesson or lab activity
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
          </div>

          <div className="mt-4 flex items-center gap-4 text-[11px] text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1B3B8C]" />
              Enrolled
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#15803D]" />
              Active Learners
            </span>
          </div>

          <svg
            viewBox="0 0 500 200"
            role="img"
            aria-label="Enrollments and active learners bar chart"
            className="mt-3 h-auto w-full"
          >
            <line x1="36" y1="162" x2="480" y2="162" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="36" y1="92" x2="480" y2="92" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="36" y1="22" x2="480" y2="22" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            {data.courseMetrics.map((c, idx) => {
              const slotW = 444 / Math.max(1, data.courseMetrics.length);
              const centerX = 36 + slotW * idx + slotW / 2;
              const enrolledH = Math.round((c.enrollment_count / maxEnrollmentOrActive) * 130);
              const activeH = Math.round((c.active_learner_count / maxEnrollmentOrActive) * 130);
              return (
                <g key={c.course_id}>
                  <rect
                    x={centerX - 30}
                    y={162 - enrolledH}
                    width="24"
                    height={Math.max(2, enrolledH)}
                    rx="3"
                    fill="#1B3B8C"
                  >
                    <title>{`${c.course_title}: ${c.enrollment_count} enrolled`}</title>
                  </rect>
                  <text
                    x={centerX - 18}
                    y={156 - enrolledH}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="monospace"
                    fill="#0F172A"
                  >
                    {c.enrollment_count}
                  </text>

                  <rect
                    x={centerX + 6}
                    y={162 - activeH}
                    width="24"
                    height={Math.max(2, activeH)}
                    rx="3"
                    fill="#15803D"
                  >
                    <title>{`${c.course_title}: ${c.active_learner_count} active learners`}</title>
                  </rect>
                  <text
                    x={centerX + 18}
                    y={156 - activeH}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="monospace"
                    fill="#0F172A"
                  >
                    {c.active_learner_count}
                  </text>

                  <text
                    x={centerX}
                    y="182"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#334155"
                  >
                    {shortCourseLabel(c.course_title)}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        {/* Chart 2: Completion & Lab Progress by Course */}
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              Completion &amp; Lab Progress by Course
            </h3>
            <p className="text-xs text-[#64748B]">
              Average module completion and lab completion percentages
            </p>
          </div>

          <div className="mt-4 flex items-center gap-4 text-[11px] text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1B3B8C]" />
              Avg Module Completion
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#B45309]" />
              Avg Lab Completion
            </span>
          </div>

          <div className="mt-5 space-y-5">
            {data.courseMetrics.map((c) => (
              <div key={c.course_id} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F172A]">
                    {c.course_title}
                  </span>
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                    {c.modules_total} mods &middot; {c.labs_total} labs &middot;{" "}
                    {c.exam_pass_count} passes
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded bg-[#E2E8F0]">
                      <div
                        className="h-full rounded bg-[#1B3B8C]"
                        style={{
                          width: `${Math.min(100, c.avg_module_completion_pct)}%`,
                        }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[11px] font-semibold text-[#1B3B8C] tabular-nums">
                      {c.avg_module_completion_pct}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded bg-[#E2E8F0]">
                      <div
                        className="h-full rounded bg-[#B45309]"
                        style={{
                          width: `${Math.min(100, c.avg_lab_completion_pct)}%`,
                        }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[11px] font-semibold text-[#B45309] tabular-nums">
                      {c.avg_lab_completion_pct}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Chart 3: Course Ratings & Evaluation Scores */}
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              Course Ratings &amp; Evaluation Scores
            </h3>
            <p className="text-xs text-[#64748B]">
              Average public review star rating vs. pre-final evaluation score (out of 5.0)
            </p>
          </div>

          <div className="mt-4 flex items-center gap-4 text-[11px] text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#B45309]" />
              Public Review Avg
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1B3B8C]" />
              Evaluation Overall Avg
            </span>
          </div>

          <svg
            viewBox="0 0 500 200"
            role="img"
            aria-label="Course ratings and evaluation comparison chart"
            className="mt-3 h-auto w-full"
          >
            {[0, 2.5, 5].map((tick) => {
              const y = 160 - (tick / 5) * 130;
              return (
                <g key={tick}>
                  <line
                    x1="36"
                    y1={y}
                    x2="480"
                    y2={y}
                    stroke={tick === 0 ? "#CBD5E1" : "#E2E8F0"}
                    strokeDasharray={tick === 0 ? undefined : "3 3"}
                  />
                  <text
                    x="28"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="monospace"
                    fill="#64748B"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {data.courseMetrics.map((c, idx) => {
              const slotW = 444 / Math.max(1, data.courseMetrics.length);
              const centerX = 36 + slotW * idx + slotW / 2;
              const revH = (c.avg_star_rating / 5) * 130;
              const evalH = (c.avg_eval_overall / 5) * 130;
              return (
                <g key={c.course_id}>
                  <rect
                    x={centerX - 30}
                    y={160 - revH}
                    width="24"
                    height={Math.max(2, revH)}
                    rx="3"
                    fill="#B45309"
                  >
                    <title>{`${c.course_title}: ${c.avg_star_rating} / 5 (${c.review_count} reviews)`}</title>
                  </rect>
                  <text
                    x={centerX - 18}
                    y={154 - revH}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    fill="#0F172A"
                  >
                    {c.review_count > 0 ? c.avg_star_rating.toFixed(1) : "--"}
                  </text>

                  <rect
                    x={centerX + 6}
                    y={160 - evalH}
                    width="24"
                    height={Math.max(2, evalH)}
                    rx="3"
                    fill="#1B3B8C"
                  >
                    <title>{`${c.course_title}: ${c.avg_eval_overall} / 5 (${c.eval_count} evaluations)`}</title>
                  </rect>
                  <text
                    x={centerX + 18}
                    y={154 - evalH}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    fill="#0F172A"
                  >
                    {c.eval_count > 0 ? c.avg_eval_overall.toFixed(1) : "--"}
                  </text>

                  <text
                    x={centerX}
                    y="182"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#334155"
                  >
                    {shortCourseLabel(c.course_title)}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        {/* Chart 4: 30-Day Student Registration Trend */}
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              30-Day Student Registration Trend
            </h3>
            <p className="text-xs text-[#64748B]">
              Daily account signups over the trailing 30 days (UTC)
            </p>
          </div>

          <svg
            viewBox={`0 0 ${trendW} ${trendH}`}
            role="img"
            aria-label="30-day student registration line chart"
            className="mt-5 h-auto w-full"
          >
            <line
              x1={padL}
              y1={padT + innerH}
              x2={trendW - padR}
              y2={padT + innerH}
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <line
              x1={padL}
              y1={padT + innerH / 2}
              x2={trendW - padR}
              y2={padT + innerH / 2}
              stroke="#E2E8F0"
              strokeDasharray="3 3"
            />
            <line
              x1={padL}
              y1={padT}
              x2={trendW - padR}
              y2={padT}
              stroke="#E2E8F0"
              strokeDasharray="3 3"
            />

            <text x={padL - 6} y={padT + 4} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#64748B">
              {maxDailySignup}
            </text>
            <text x={padL - 6} y={padT + innerH + 4} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#64748B">
              0
            </text>

            {areaPath && <path d={areaPath} fill="#1B3B8C" fillOpacity="0.10" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#1B3B8C"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}

            {trendPoints.map((pt) => (
              <circle
                key={pt.date}
                cx={pt.x}
                cy={pt.y}
                r={pt.count > 0 ? 3.2 : 1.5}
                fill="#1B3B8C"
              >
                <title>{`${pt.label}: ${pt.count} signup${pt.count === 1 ? "" : "s"}`}</title>
              </circle>
            ))}

            {[0, 9, 19, 29].map((i) => {
              const pt = trendPoints[i];
              if (!pt) return null;
              return (
                <text
                  key={pt.date}
                  x={pt.x}
                  y={trendH - 8}
                  textAnchor={i === 0 ? "start" : i === 29 ? "end" : "middle"}
                  fontSize="10"
                  fontFamily="monospace"
                  fill="#64748B"
                >
                  {pt.label}
                </text>
              );
            })}
          </svg>
        </section>
      </div>

      {/* Reviews, Complaints & Evaluations Inbox */}
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Reviews, Complaints &amp; Evaluations Inbox
            </h2>
            <p className="mt-0.5 text-xs text-[#475569]">
              Triage private complaints, moderate published reviews, and review
              mandatory pre-final course evaluations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter feedback by course"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] sm:text-sm"
            >
              <option value="all">All Courses</option>
              {data.courseMetrics.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_title}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(
                  e.target.value as "all" | "review" | "complaint" | "evaluation"
                )
              }
              aria-label="Filter feedback category"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] sm:text-sm"
            >
              <option value="all">All Categories</option>
              <option value="review">Reviews</option>
              <option value="complaint">Complaints</option>
              <option value="evaluation">Pre-Final Evaluations</option>
            </select>

            {categoryFilter !== "evaluation" && (
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "open" | "reviewed" | "resolved"
                  )
                }
                aria-label="Filter feedback status"
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] sm:text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="reviewed">Reviewed</option>
                <option value="resolved">Resolved</option>
              </select>
            )}
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {filteredReviews.length === 0 && filteredEvaluations.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#475569]">
              No reviews, complaints, or evaluations match your current filters.
            </div>
          ) : (
            <>
              {filteredReviews.map((row) => {
                const isBusy = busyId === row.id;
                return (
                  <article key={row.id} className="space-y-3 p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                              row.feedback_type === "complaint"
                                ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                                : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                            }`}
                          >
                            {row.feedback_type === "complaint" ? (
                              <Lock className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <MessageSquare
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            )}
                            {row.feedback_type === "complaint"
                              ? "Private Complaint"
                              : "Public Review"}
                          </span>

                          <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                            {row.course_title}
                          </span>

                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#B45309] tabular-nums">
                            <Star
                              className="h-3.5 w-3.5 fill-[#B45309]"
                              aria-hidden="true"
                            />
                            {row.rating}/5
                          </span>
                        </div>

                        <p className="text-xs text-[#475569]">
                          <strong className="font-semibold text-[#0F172A]">
                            {row.student_name}
                          </strong>{" "}
                          ({row.student_email}) &middot;{" "}
                          <span suppressHydrationWarning>
                            {formatDateTime(row.created_at)}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={statusDrafts[row.id] ?? row.admin_status}
                          onChange={(e) =>
                            setStatusDrafts((prev) => ({
                              ...prev,
                              [row.id]: e.target.value as
                                | "open"
                                | "reviewed"
                                | "resolved",
                            }))
                          }
                          disabled={isBusy}
                          aria-label={`Status for ${row.student_name} submission`}
                          className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
                        >
                          <option value="open">Open</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="resolved">Resolved</option>
                        </select>

                        {deleteConfirmId === row.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteReview(row.id)}
                              className="rounded bg-[#991B1B] px-2.5 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#7F1D1D]"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2 py-1.5 text-xs text-[#475569]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteConfirmId(row.id)}
                            aria-label="Delete feedback"
                            className="rounded border border-[#FECACA] bg-[#FEF2F2] p-1.5 text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {row.title && (
                      <h4 className="text-sm font-semibold text-[#0F172A]">
                        {row.title}
                      </h4>
                    )}
                    <p className="text-sm leading-relaxed text-[#334155]">
                      {row.comment}
                    </p>

                    <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={noteDrafts[row.id] ?? ""}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [row.id]: e.target.value,
                          }))
                        }
                        disabled={isBusy}
                        maxLength={1500}
                        placeholder="Add private admin note (internal only)..."
                        className="min-w-0 flex-1 rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSaveReview(row)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#1B3B8C] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Save</span>
                      </button>
                    </div>
                  </article>
                );
              })}

              {filteredEvaluations.map((ev) => (
                <article key={ev.id} className="space-y-3 bg-[#FAF9F6]/40 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[10px] font-semibold text-[#15803D] uppercase">
                        <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
                        Pre-Final Evaluation
                      </span>
                      <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                        {ev.course_title}
                      </span>
                    </div>
                    <span
                      className="text-[11px] text-[#64748B]"
                      suppressHydrationWarning
                    >
                      {formatDateTime(ev.submitted_at)}
                    </span>
                  </div>

                  <p className="text-xs text-[#475569]">
                    <strong className="font-semibold text-[#0F172A]">
                      {ev.student_name}
                    </strong>{" "}
                    ({ev.student_email})
                  </p>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { label: "Clarity", value: ev.clarity_rating },
                      { label: "Applied Labs", value: ev.labs_rating },
                      { label: "Structure", value: ev.structure_rating },
                      { label: "Overall", value: ev.overall_rating },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs"
                      >
                        <p className="text-[10px] text-[#64748B] uppercase">
                          {metric.label}
                        </p>
                        <p className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {metric.value} / 5
                        </p>
                      </div>
                    ))}
                  </div>

                  {(ev.strengths || ev.improvements) && (
                    <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      {ev.strengths && (
                        <div className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                          <p className="font-semibold text-[#0F172A]">
                            Strengths
                          </p>
                          <p className="mt-1 leading-relaxed text-[#475569]">
                            {ev.strengths}
                          </p>
                        </div>
                      )}
                      {ev.improvements && (
                        <div className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                          <p className="font-semibold text-[#0F172A]">
                            Suggestions for Improvement
                          </p>
                          <p className="mt-1 leading-relaxed text-[#475569]">
                            {ev.improvements}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
