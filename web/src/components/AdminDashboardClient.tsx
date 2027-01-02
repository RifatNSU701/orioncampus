"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FlaskConical,
  Library,
  Loader2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { AdminDashboardPayload, AdminUserRow } from "@/lib/admin-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { AdminLessonsCms } from "@/components/admin/AdminLessonsCms";
import { AdminTopicsCms } from "@/components/admin/AdminTopicsCms";
import { AdminLabsCms } from "@/components/admin/AdminLabsCms";
import { AdminExamsTab } from "@/components/admin/AdminExamsTab";
import { AdminAuditLogTab } from "@/components/admin/AdminAuditLogTab";
import { AdminAnalyticsTab } from "@/components/admin/AdminAnalyticsTab";
import { AdminRetakeRequestsTab } from "@/components/admin/AdminRetakeRequestsTab";
import { AdminGroupsChatTab } from "@/components/admin/AdminGroupsChatTab";
import { AdminStudentDossierDrawer } from "@/components/admin/AdminStudentDossierDrawer";

type AdminTabKey =
  | "students"
  | "groups"
  | "retakes"
  | "analytics"
  | "exams"
  | "lessons"
  | "topics"
  | "labs"
  | "audit";

type StatusFilterKey = "all" | "active" | "suspended";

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

const ACTION_SUCCESS_MESSAGES: Record<AdminAction, string> = {
  suspend: "The user account has been suspended.",
  activate: "The user account has been reactivated.",
  reset_progress: "All course, lab, and reading progress has been reset.",
  mark_completed: "The user is now marked as having completed the course.",
  revoke_completed: "Course completion status has been removed.",
  delete_user: "The user account has been permanently deleted.",
};

function getInitials(name: string | null, email: string): string {
  const source = name?.trim() || email.split("@")[0] || "ST";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminDashboardClient({
  initialData,
  currentAdmin,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabKey>("students");
  const [data, setData] = useState<AdminDashboardPayload>(initialData);
  const [livePendingRetakes, setLivePendingRetakes] = useState(
    initialData.pendingRetakeCount
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterKey>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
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

  const selectedUser = useMemo(() => {
    if (!selectedUserId) return null;
    return data.users.find((u) => u.id === selectedUserId) ?? null;
  }, [data.users, selectedUserId]);

  const selectedUserExamAttempts = useMemo(() => {
    if (!selectedUserId) return [];
    return data.examAttempts.filter((a) => a.user_id === selectedUserId);
  }, [data.examAttempts, selectedUserId]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return data.users.filter((user) => {
      if (statusFilter === "active" && user.status !== "active") {
        return false;
      }
      if (statusFilter === "suspended" && user.status !== "suspended") {
        return false;
      }
      if (!query) return true;

      const phoneCombined = [user.phone_country_code, user.phone_number]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (user.full_name ?? "").toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        phoneCombined.includes(query) ||
        (user.institute ?? "").toLowerCase().includes(query) ||
        (user.occupation ?? "").toLowerCase().includes(query)
      );
    });
  }, [data.users, searchQuery, statusFilter]);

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
            : "Could not refresh console data.";
        setFeedback({ type: "error", message });
        return;
      }

      setData(payload as AdminDashboardPayload);
      setLivePendingRetakes(
        (payload as AdminDashboardPayload).pendingRetakeCount ?? 0
      );
      if (showFeedback) {
        setFeedback({
          type: "success",
          message: "Directory, exams, and audit log refreshed.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to refresh data.",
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

      if (action === "delete_user" && selectedUserId === user.id) {
        setSelectedUserId(null);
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

  const kpiCards = [
    {
      label: "Total Students",
      value: data.stats.totalUsers,
      detail: `+${data.stats.newLast7Days} last 7 days`,
      icon: Users,
      tone: "text-[#1B3B8C]",
    },
    {
      label: "Active Accounts",
      value: data.stats.activeUsers,
      detail: `${data.stats.suspendedUsers} suspended`,
      icon: UserCheck,
      tone: "text-[#15803D]",
    },
    {
      label: "Modules Completed",
      value: data.stats.totalModulesCompleted,
      detail: `${data.stats.totalLessons} published lessons`,
      icon: BookOpen,
      tone: "text-[#1B3B8C]",
    },
    {
      label: "Exams Passed",
      value: data.stats.totalExamsPassed,
      detail: `${data.examAttempts.length} total attempts`,
      icon: ShieldCheck,
      tone: "text-[#15803D]",
    },
    {
      label: "Certificates Issued",
      value: data.stats.totalCertificatesIssued,
      detail: "Verifiable credentials",
      icon: Award,
      tone: "text-[#B45309]",
    },
  ];

  const statusTabs: Array<{
    key: StatusFilterKey;
    label: string;
    count: number;
  }> = [
    { key: "all", label: "All", count: data.stats.totalUsers },
    { key: "active", label: "Active", count: data.stats.activeUsers },
    { key: "suspended", label: "Suspended", count: data.stats.suspendedUsers },
  ];

  const navTabs: Array<{
    key: AdminTabKey;
    label: string;
    icon: typeof Users;
    badge?: number;
    badgeTone?: "amber";
  }> = [
    {
      key: "students",
      label: "Students",
      icon: Users,
      badge: data.stats.totalUsers,
    },
    {
      key: "groups",
      label: "Groups & Chat",
      icon: MessageSquare,
    },
    {
      key: "retakes",
      label: "Retake Requests",
      icon: RotateCcw,
      badge: livePendingRetakes > 0 ? livePendingRetakes : undefined,
      badgeTone: livePendingRetakes > 0 ? "amber" : undefined,
    },
    {
      key: "analytics",
      label: "Analytics & Reviews",
      icon: BarChart3,
    },
    {
      key: "exams",
      label: "Exams & Certificates",
      icon: Award,
      badge: data.stats.totalCertificatesIssued,
    },
    { key: "lessons", label: "Lessons CMS", icon: BookOpen },
    { key: "topics", label: "Topics CMS", icon: Library },
    { key: "labs", label: "Labs CMS", icon: FlaskConical },
    {
      key: "audit",
      label: "Audit Log",
      icon: ClipboardList,
      badge: data.auditLogs.length,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Executive Header Bar */}
      <header className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="h-1.5 w-full bg-[#1B3B8C]" />
        <div className="flex flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Owner Administration Portal
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
              OrionCampus Administration
            </h1>
            <p className="mt-1 text-xs text-[#475569]">
              Signed in as{" "}
              <span className="font-medium text-[#0F172A]">
                {currentAdmin.full_name?.trim() || currentAdmin.email}
              </span>{" "}
              ({currentAdmin.email})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DBEAFE] bg-[#EFF4FC] px-3.5 py-2 text-xs font-semibold text-[#1B3B8C] transition-colors hover:bg-[#DBEAFE] sm:text-sm"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void refreshDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#475569] ${
                  refreshing ? "animate-spin" : ""
                }`}
                aria-hidden="true"
              />
              <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] sm:text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Global Feedback Banner */}
      {livePendingRetakes > 0 && (
        <div
          role="status"
          className="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-3.5 text-sm text-[#92400E] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <span className="font-medium">
              {livePendingRetakes} pending extra retake request
              {livePendingRetakes === 1 ? "" : "s"} require administrative
              review.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("retakes")}
            className="shrink-0 rounded-md bg-[#B45309] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
          >
            Review Queue
          </button>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-5 flex items-start justify-between gap-3 rounded-lg border p-4 text-sm ${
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

      {/* Top 5 Executive KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
                  {card.label}
                </p>
                <Icon
                  className={`h-4 w-4 shrink-0 ${card.tone}`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">{card.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Section Navigation Tabs */}
      <nav
        role="tablist"
        aria-label="Administration sections"
        className="mt-6 flex flex-wrap items-center gap-1.5 overflow-x-auto rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-2"
      >
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setSelectedUserId(null);
                setActiveTab(tab.key);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                selected
                  ? "bg-[#1B3B8C] text-[#FFFFFF]"
                  : "text-[#475569] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                    tab.badgeTone === "amber"
                      ? selected
                        ? "bg-[#FEF3C7] text-[#92400E]"
                        : "border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                      : selected
                        ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                        : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Tab Body */}
      <div className="mt-6">
        {activeTab === "students" && selectedUser && (
          <AdminStudentDossierDrawer
            key={selectedUser.id}
            user={selectedUser}
            examAttempts={selectedUserExamAttempts}
            isSelf={selectedUser.id === currentAdmin.id}
            isBusy={busyUserId === selectedUser.id}
            profileSchemaReady={data.profileSchemaReady}
            onClose={() => setSelectedUserId(null)}
            onProfileSaved={async (message) => {
              await refreshDashboard(false);
              setFeedback({ type: "success", message });
            }}
            onAction={async (action) => {
              await executeAction(selectedUser, action);
            }}
            onRequestConfirm={(action) => {
              setConfirmReason("");
              setPendingConfirm({ user: selectedUser, action });
            }}
          />
        )}

        {activeTab === "students" && !selectedUser && (
          <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
            <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, phone, institute, or occupation..."
                  aria-label="Search students"
                  className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter student status"
              >
                {statusTabs.map((tab) => {
                  const isSelected = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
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

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    <th className="min-w-[260px] px-5 py-3.5 whitespace-nowrap">Student</th>
                    <th className="min-w-[150px] px-4 py-3.5 whitespace-nowrap">Phone</th>
                    <th className="min-w-[210px] px-4 py-3.5 whitespace-nowrap">Occupation &amp; Institute</th>
                    <th className="min-w-[220px] px-4 py-3.5 whitespace-nowrap">Progress &amp; Certificates</th>
                    <th className="min-w-[110px] px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="min-w-[170px] px-5 py-3.5 text-right whitespace-nowrap">Dossier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-[#475569]"
                      >
                        No accounts match your current search or filter.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const isSelf = user.id === currentAdmin.id;
                      const formattedPhone = user.phone_number
                        ? [user.phone_country_code, user.phone_number]
                            .filter(Boolean)
                            .join(" ")
                        : null;
                      const totalMods = user.course_progress.reduce(
                        (s, cp) => s + cp.modules_total,
                        0
                      );
                      const pct =
                        totalMods > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (user.modules_completed / totalMods) * 100
                              )
                            )
                          : 0;

                      return (
                        <tr
                          key={user.id}
                          className="align-middle transition-colors hover:bg-[#FAF9F6]/70"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {user.avatar_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={user.avatar_url}
                                  alt={user.full_name || user.email}
                                  className="h-10 w-10 shrink-0 rounded-full border border-[#CBD5E1] object-cover"
                                />
                              ) : (
                                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-xs font-semibold text-[#1B3B8C]">
                                  {getInitials(user.full_name, user.email)}
                                </span>
                              )}

                              <div className="min-w-0">
                                <p className="truncate font-medium text-[#0F172A]">
                                  {user.full_name?.trim() || "Unnamed user"}
                                  {user.role === "admin" && (
                                    <span className="ml-2 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-1.5 py-0.5 text-[10px] font-semibold text-[#1B3B8C] uppercase">
                                      Admin
                                    </span>
                                  )}
                                  {isSelf && (
                                    <span className="ml-1.5 rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B] uppercase">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-[#475569]">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            {formattedPhone ? (
                              <span className="font-mono text-xs text-[#0F172A] tabular-nums">
                                {formattedPhone}
                              </span>
                            ) : (
                              <span className="text-xs text-[#94A3B8]">
                                Not set
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-4">
                            <p className="text-xs font-medium text-[#0F172A]">
                              {user.occupation || (
                                <span className="font-normal text-[#94A3B8]">
                                  Occupation not set
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs text-[#64748B]">
                              {user.institute || "Institute not set"}
                            </p>
                          </td>

                          <td className="min-w-[200px] px-4 py-4">
                            <div className="flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
                              <span>
                                {user.modules_completed} / {totalMods} modules
                              </span>
                              <span className="font-mono text-[#0F172A]">
                                {pct}%
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                              <div
                                className={`h-full rounded-full ${
                                  user.course_completed_at || pct >= 100
                                    ? "bg-[#15803D]"
                                    : "bg-[#1B3B8C]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] tabular-nums">
                              <span>{user.labs_passed} labs</span>
                              <span>&middot;</span>
                              <span>{user.exams_passed} exams</span>
                              {user.certificate_codes.length > 0 && (
                                <span className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#15803D]">
                                  <Award className="h-2.5 w-2.5" aria-hidden="true" />
                                  {user.certificate_codes.length} cert
                                  {user.certificate_codes.length > 1 ? "s" : ""}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                user.status === "active"
                                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                  : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                              }`}
                            >
                              {user.status === "active" ? "Active" : "Suspended"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedUserId(user.id)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
                            >
                              <SlidersHorizontal
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Inspect &amp; Manage</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "groups" && (
          <AdminGroupsChatTab onMutated={() => void refreshDashboard(false)} />
        )}

        {activeTab === "retakes" && (
          <AdminRetakeRequestsTab
            onMutated={(nextPending) => {
              if (typeof nextPending === "number") {
                setLivePendingRetakes(nextPending);
              } else {
                void refreshDashboard(false);
              }
            }}
          />
        )}

        {activeTab === "analytics" && (
          <AdminAnalyticsTab onMutated={() => void refreshDashboard(false)} />
        )}

        {activeTab === "exams" && <AdminExamsTab attempts={data.examAttempts} />}

        {activeTab === "lessons" && (
          <AdminLessonsCms onMutated={() => void refreshDashboard(false)} />
        )}

        {activeTab === "topics" && (
          <AdminTopicsCms onMutated={() => void refreshDashboard(false)} />
        )}

        {activeTab === "labs" && (
          <AdminLabsCms onMutated={() => void refreshDashboard(false)} />
        )}

        {activeTab === "audit" && <AdminAuditLogTab logs={data.auditLogs} />}
      </div>

      {/* Confirmation Dialog */}
      {pendingConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F172A]/55 p-4"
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
            className="w-full max-w-md rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="confirm-dialog-title"
                className="font-serif text-xl font-semibold text-[#0F172A]"
              >
                {pendingConfirm.action === "delete_user"
                  ? "Delete account permanently?"
                  : "Reset student progress?"}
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
                Optional note for the audit log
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
                  void executeAction(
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
