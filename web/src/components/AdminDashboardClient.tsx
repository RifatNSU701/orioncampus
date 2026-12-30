"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Library,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import type {
  AdminDashboardPayload,
  AdminUserRow,
} from "@/lib/admin-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { AdminLessonsCms } from "@/components/admin/AdminLessonsCms";
import { AdminTopicsCms } from "@/components/admin/AdminTopicsCms";
import { AdminLabsCms } from "@/components/admin/AdminLabsCms";

type AdminTabKey = "users" | "lessons" | "topics" | "labs";

type FilterKey = "all" | "active" | "completed" | "suspended";

type AdminAction =
  | "suspend"
  | "activate"
  | "reset_progress"
  | "mark_completed"
  | "revoke_completed"
  | "delete_user";

interface PendingConfirmation {
  user: AdminUserRow;
  action: "reset_progress" | "delete_user";
}

interface AdminDashboardClientProps {
  initialData: AdminDashboardPayload;
  currentAdmin: {
    id: string;
    email: string;
    full_name: string | null;
  };
}

const ACTION_LABELS: Record<string, string> = {
  suspend: "Suspended account",
  activate: "Activated account",
  reset_progress: "Reset progress",
  mark_completed: "Marked course complete",
  revoke_completed: "Revoked completion",
  delete_user: "Deleted account",
  cms_create_lesson: "Created lesson",
  cms_update_lesson: "Updated lesson",
  cms_delete_lesson: "Deleted lesson",
  cms_create_topic: "Created topic",
  cms_update_topic: "Updated topic",
  cms_delete_topic: "Deleted topic",
  cms_create_lab: "Created lab",
  cms_update_lab: "Updated lab",
  cms_delete_lab: "Deleted lab",
};

const ACTION_SUCCESS_MESSAGES: Record<AdminAction, string> = {
  suspend: "The user account has been suspended.",
  activate: "The user account has been reactivated.",
  reset_progress: "All course, lab, and reading progress has been reset.",
  mark_completed: "The user is now marked as having completed the course.",
  revoke_completed: "Course completion status has been removed.",
  delete_user: "The user account has been permanently deleted.",
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "Never";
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

export function AdminDashboardClient({
  initialData,
  currentAdmin,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabKey>("users");
  const [data, setData] = useState<AdminDashboardPayload>(initialData);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] =
    useState<PendingConfirmation | null>(null);
  const [confirmReason, setConfirmReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && pendingConfirm && !busyUserId) {
        setPendingConfirm(null);
        setConfirmReason("");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pendingConfirm, busyUserId]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return data.users.filter((user) => {
      if (activeFilter === "active" && user.status !== "active") {
        return false;
      }
      if (activeFilter === "suspended" && user.status !== "suspended") {
        return false;
      }
      if (activeFilter === "completed" && !user.course_completed_at) {
        return false;
      }
      if (!query) return true;

      const name = (user.full_name ?? "").toLowerCase();
      const email = user.email.toLowerCase();
      return name.includes(query) || email.includes(query);
    });
  }, [data.users, searchQuery, activeFilter]);

  async function refreshDashboard(showFeedback = false) {
    setRefreshing(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "GET",
        cache: "no-store",
      });

      const payload = (await response.json()) as
        | AdminDashboardPayload
        | { error?: string };

      if (!response.ok) {
        const message =
          "error" in payload && payload.error
            ? payload.error
            : "Could not refresh user data.";
        setFeedback({ type: "error", message });
        return;
      }

      setData(payload as AdminDashboardPayload);
      if (showFeedback) {
        setFeedback({
          type: "success",
          message: "User list and activity log refreshed.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to refresh user data.",
      });
    } finally {
      setRefreshing(false);
    }
  }

  async function executeAction(
    user: AdminUserRow,
    action: AdminAction,
    reason?: string
  ) {
    setFeedback(null);
    setBusyUserId(user.id);

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}/action`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            reason: reason?.trim() || undefined,
          }),
        }
      );

      const result = (await response.json()) as {
        success?: boolean;
        error?: string;
        warning?: string;
      };

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: result.error || "Could not complete the requested action.",
        });
        return;
      }

      await refreshDashboard(false);
      setFeedback({
        type: "success",
        message: result.warning || ACTION_SUCCESS_MESSAGES[action],
      });
      setPendingConfirm(null);
      setConfirmReason("");
    } catch {
      setFeedback({
        type: "error",
        message: "Something went wrong while contacting the server.",
      });
    } finally {
      setBusyUserId(null);
    }
  }

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const filterTabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: "all", label: "All", count: data.stats.totalUsers },
    { key: "active", label: "Active", count: data.stats.activeUsers },
    {
      key: "completed",
      label: "Completed Course",
      count: data.stats.completedUsers,
    },
    { key: "suspended", label: "Suspended", count: data.stats.suspendedUsers },
  ];

  const kpiCards = [
    {
      label: "Total Users",
      value: data.stats.totalUsers,
      detail: `${data.stats.totalLessons} published lessons tracked`,
      icon: Users,
      tone: "text-[#1B3B8C]",
    },
    {
      label: "Active Users",
      value: data.stats.activeUsers,
      detail: `${data.stats.suspendedUsers} suspended accounts`,
      icon: UserCheck,
      tone: "text-[#15803D]",
    },
    {
      label: "Completed Full Course",
      value: data.stats.completedUsers,
      detail: "Marked as finished",
      icon: CheckCircle2,
      tone: "text-[#15803D]",
    },
    {
      label: "New Signups (Last 7 Days)",
      value: data.stats.newLast7Days,
      detail: "Joined this week",
      icon: Shield,
      tone: "text-[#1B3B8C]",
    },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Owner Console
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            OrionCampus Admin Console
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Signed in as{" "}
            <span className="font-medium text-[#0F172A]">
              {currentAdmin.full_name?.trim() || currentAdmin.email}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => refreshDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#475569] ${
                refreshing ? "animate-spin" : ""
              }`}
              aria-hidden="true"
            />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-6 flex items-start justify-between gap-3 rounded-lg border p-4 text-sm ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded p-0.5 text-current opacity-70 transition-opacity hover:opacity-100"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 4-Tab Institutional Console Navigation */}
      <div
        role="tablist"
        aria-label="Admin console sections"
        className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-2"
      >
        {(
          [
            { key: "users", label: "Users & Progress", icon: Users },
            { key: "lessons", label: "Lessons CMS", icon: BookOpen },
            { key: "topics", label: "Topic Library CMS", icon: Library },
            { key: "labs", label: "Labs & Challenges CMS", icon: FlaskConical },
          ] as Array<{ key: AdminTabKey; label: string; icon: typeof Users }>
        ).map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                selected
                  ? "bg-[#1B3B8C] text-[#FFFFFF]"
                  : "text-[#475569] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "lessons" && (
        <div className="mt-6">
          <AdminLessonsCms onMutated={() => void refreshDashboard(false)} />
        </div>
      )}

      {activeTab === "topics" && (
        <div className="mt-6">
          <AdminTopicsCms onMutated={() => void refreshDashboard(false)} />
        </div>
      )}

      {activeTab === "labs" && (
        <div className="mt-6">
          <AdminLabsCms onMutated={() => void refreshDashboard(false)} />
        </div>
      )}

      {activeTab === "users" && (
        <>
      {/* KPI Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium tracking-wide text-[#475569] uppercase">
                  {card.label}
                </p>
                <Icon
                  className={`h-4 w-4 shrink-0 ${card.tone}`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">{card.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search users by name or email"
              className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter users"
          >
            {filterTabs.map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                      : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      isSelected
                        ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                        : "bg-[#E2E8F0] text-[#334155]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-5 py-3.5">User</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Signed Up</th>
                <th className="px-4 py-3.5">Course Progress</th>
                <th className="px-4 py-3.5">Exam &amp; Certificate</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Last Active</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-[#475569]"
                  >
                    No users match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelf = user.id === currentAdmin.id;
                  const isBusy = busyUserId === user.id;
                  const totalLessons = data.stats.totalLessons;
                  const pct =
                    totalLessons > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (user.lessons_completed / totalLessons) * 100
                          )
                        )
                      : user.course_completed_at
                        ? 100
                        : 0;

                  return (
                    <tr
                      key={user.id}
                      className="align-top transition-colors hover:bg-[#FAF9F6]/60"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#0F172A]">
                          {user.full_name?.trim() || "Unnamed user"}
                          {isSelf && (
                            <span className="ml-2 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-1.5 py-0.5 text-[10px] font-medium text-[#1B3B8C] uppercase">
                              You
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                            user.role === "admin"
                              ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                              : "border-[#E2E8F0] bg-[#FAF9F6] text-[#334155]"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td
                        className="px-4 py-4 font-mono text-xs text-[#334155] tabular-nums"
                        suppressHydrationWarning
                      >
                        {formatDateTime(user.created_at)}
                      </td>

                      <td className="min-w-[180px] px-4 py-4">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              user.course_completed_at
                                ? "bg-[#15803D]"
                                : "bg-[#1B3B8C]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-[#334155] tabular-nums">
                          {user.lessons_completed} / {totalLessons} lessons
                          <span className="text-[#64748B]">
                            {" "}
                            &middot; {user.labs_passed} labs passed
                          </span>
                        </p>
                        {user.average_score > 0 && (
                          <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                            Avg lab score: {user.average_score}%
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {user.best_exam_score !== null ? (
                          <div className="space-y-1">
                            <p className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                              Best: {user.best_exam_score}%
                            </p>
                            {user.certificate_code ? (
                              <Link
                                href={`/verify/${encodeURIComponent(user.certificate_code)}`}
                                className="inline-block font-mono text-[11px] font-medium text-[#1B3B8C] underline underline-offset-2 hover:text-[#152E6E]"
                              >
                                {user.certificate_code}
                              </Link>
                            ) : (
                              <p className="text-[11px] text-[#64748B]">
                                Not passed yet
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#94A3B8]">
                            No attempts
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              user.status === "active"
                                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {user.status === "active" ? "Active" : "Suspended"}
                          </span>
                          {user.course_completed_at && (
                            <span className="inline-flex rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                              Completed
                            </span>
                          )}
                        </div>
                      </td>

                      <td
                        className="px-4 py-4 font-mono text-xs text-[#334155] tabular-nums"
                        suppressHydrationWarning
                      >
                        {formatDateTime(user.last_active_at)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {user.status === "active" ? (
                            <button
                              type="button"
                              disabled={isBusy || isSelf}
                              onClick={() => executeAction(user, "suspend")}
                              title={
                                isSelf
                                  ? "You cannot suspend your own account."
                                  : "Suspend account"
                              }
                              className="inline-flex items-center gap-1 rounded border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-medium text-[#92400E] transition-colors hover:bg-[#FEF3C7] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <UserMinus
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>Suspend</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => executeAction(user, "activate")}
                              className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-xs font-medium text-[#15803D] transition-colors hover:bg-[#DCFCE7] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <UserCheck
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>Activate</span>
                            </button>
                          )}

                          {user.course_completed_at ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                executeAction(user, "revoke_completed")
                              }
                              className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              Revoke
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                executeAction(user, "mark_completed")
                              }
                              className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] transition-colors hover:bg-[#EFF4FC] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              Mark Complete
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setConfirmReason("");
                              setPendingConfirm({
                                user,
                                action: "reset_progress",
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <RotateCcw
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Reset Progress</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() => {
                              setConfirmReason("");
                              setPendingConfirm({
                                user,
                                action: "delete_user",
                              });
                            }}
                            title={
                              isSelf
                                ? "You cannot delete your own account."
                                : "Delete account"
                            }
                            className="inline-flex items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-medium text-[#991B1B] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Admin Activity Log */}
      <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
            Recent Admin Activity Log
          </h2>
          <p className="mt-1 text-xs text-[#475569]">
            Showing the latest 25 recorded administrator actions.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-5 py-3">Action</th>
                <th className="px-4 py-3">Target User</th>
                <th className="px-4 py-3">Performed By</th>
                <th className="px-4 py-3">Note</th>
                <th className="px-5 py-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {data.auditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#475569]"
                  >
                    No administrator actions have been recorded yet.
                  </td>
                </tr>
              ) : (
                data.auditLogs.map((log) => {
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
                        {ACTION_LABELS[log.action] ?? log.action}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#334155]">
                        {log.target_user_id ? log.target_label : cmsTarget || log.target_label}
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
        </>
      )}

      {/* Confirmation Dialog */}
      {pendingConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          onClick={() => {
            if (!busyUserId) {
              setPendingConfirm(null);
              setConfirmReason("");
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="confirm-dialog-title"
                className="font-serif text-xl font-semibold text-[#0F172A]"
              >
                {pendingConfirm.action === "delete_user"
                  ? "Delete user account?"
                  : "Reset user progress?"}
              </h3>
              <button
                type="button"
                disabled={Boolean(busyUserId)}
                onClick={() => {
                  setPendingConfirm(null);
                  setConfirmReason("");
                }}
                aria-label="Close dialog"
                className="rounded p-1 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              {pendingConfirm.action === "delete_user" ? (
                <>
                  This will permanently delete{" "}
                  <strong className="font-medium text-[#0F172A]">
                    {pendingConfirm.user.email}
                  </strong>{" "}
                  and all saved progress. This cannot be undone.
                </>
              ) : (
                <>
                  This will clear all completed lessons, lab attempts, topic
                  reads, and completion status for{" "}
                  <strong className="font-medium text-[#0F172A]">
                    {pendingConfirm.user.email}
                  </strong>
                  . Their account will stay active.
                </>
              )}
            </p>

            <div className="mt-4">
              <label
                htmlFor="confirm-reason"
                className="block text-xs font-medium text-[#334155]"
              >
                Optional note for the activity log
              </label>
              <input
                id="confirm-reason"
                type="text"
                value={confirmReason}
                onChange={(e) => setConfirmReason(e.target.value)}
                placeholder="Reason for this action"
                maxLength={500}
                className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={Boolean(busyUserId)}
                onClick={() => {
                  setPendingConfirm(null);
                  setConfirmReason("");
                }}
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(busyUserId)}
                onClick={() =>
                  executeAction(
                    pendingConfirm.user,
                    pendingConfirm.action,
                    confirmReason
                  )
                }
                className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors disabled:opacity-60 ${
                  pendingConfirm.action === "delete_user"
                    ? "bg-[#991B1B] hover:bg-[#7F1D1D]"
                    : "bg-[#1B3B8C] hover:bg-[#152E6E]"
                }`}
              >
                {busyUserId && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {pendingConfirm.action === "delete_user"
                    ? "Yes, Delete Account"
                    : "Yes, Reset Progress"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
