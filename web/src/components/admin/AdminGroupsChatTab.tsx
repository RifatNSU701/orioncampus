"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Megaphone,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { formatFileSize, type ChatMessageItem } from "@/lib/chat-helpers";

interface AdminChatStudent {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  institute: string | null;
  status: string;
  courses: string[];
}

interface AdminCustomGroup {
  id: string;
  title: string;
  description: string | null;
  memberIds: string[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

interface AdminBroadcastRoom {
  id: string;
  courseId: string | null;
  courseSlug: string | null;
  courseTitle: string | null;
  title: string;
  description: string | null;
  memberCount: number;
  updatedAt: string;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function AdminGroupsChatTab({
  onMutated,
}: {
  onMutated: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [schemaReady, setSchemaReady] = useState(true);
  const [error, setError] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);

  const [students, setStudents] = useState<AdminChatStudent[]>([]);
  const [customGroups, setCustomGroups] = useState<AdminCustomGroup[]>([]);
  const [broadcastRooms, setBroadcastRooms] = useState<AdminBroadcastRoom[]>(
    []
  );

  // Create form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  // Inline edit state
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editMemberIds, setEditMemberIds] = useState<string[]>([]);
  const [editSearch, setEditSearch] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);

  // Inline message moderation state
  const [modRoomId, setModRoomId] = useState<string>("");
  const [modMessages, setModMessages] = useState<ChatMessageItem[]>([]);
  const [modLoading, setModLoading] = useState(false);
  const [modDeletingId, setModDeletingId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/chat/groups", { cache: "no-store" });
        const data = (await res.json()) as {
          schemaReady?: boolean;
          students?: AdminChatStudent[];
          customGroups?: AdminCustomGroup[];
          broadcastRooms?: AdminBroadcastRoom[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || "Could not load chat groups.");
          return;
        }
        setSchemaReady(data.schemaReady !== false);
        setStudents(data.students ?? []);
        setCustomGroups(data.customGroups ?? []);
        setBroadcastRooms(data.broadcastRooms ?? []);
      } catch {
        if (!cancelled) {
          setError("Could not reach the server to load chat groups.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadNonce]);

  useEffect(() => {
    if (!modRoomId) return;
    let cancelled = false;
    async function loadModMessages() {
      setModLoading(true);
      try {
        const res = await fetch(
          `/api/chat/rooms/${encodeURIComponent(modRoomId)}/messages`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as { messages?: ChatMessageItem[] };
        if (!cancelled && res.ok) {
          setModMessages(data.messages ?? []);
        }
      } finally {
        if (!cancelled) setModLoading(false);
      }
    }
    const timer = window.setTimeout(() => {
      void loadModMessages();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [modRoomId]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.courses.some((c) => c.toLowerCase().includes(q))
    );
  }, [students, studentSearch]);

  const filteredEditStudents = useMemo(() => {
    const q = editSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.courses.some((c) => c.toLowerCase().includes(q))
    );
  }, [students, editSearch]);

  function toggleNewStudent(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleEditStudent(id: string) {
    setEditMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function openInlineEdit(group: AdminCustomGroup) {
    setEditingGroupId(group.id);
    setEditTitle(group.title);
    setEditDescription(group.description ?? "");
    setEditMemberIds([...group.memberIds]);
    setEditSearch("");
    setFeedback(null);
  }

  async function handleCreateGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    if (newTitle.trim().length < 2) {
      setFeedback({
        type: "error",
        message: "Group title must be at least 2 characters.",
      });
      return;
    }
    if (selectedIds.length === 0) {
      setFeedback({
        type: "error",
        message: "Select at least one student to create this custom group.",
      });
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/chat/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDescription.trim() || undefined,
          member_ids: selectedIds,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Could not create custom group.",
        });
        return;
      }

      setNewTitle("");
      setNewDescription("");
      setSelectedIds([]);
      setStudentSearch("");
      setFeedback({
        type: "success",
        message: "Custom group created and selected students added.",
      });
      setReloadNonce((n) => n + 1);
      onMutated();
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to create group.",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveGroupEdit(groupId: string) {
    setFeedback(null);
    if (editTitle.trim().length < 2) {
      setFeedback({
        type: "error",
        message: "Group title must be at least 2 characters.",
      });
      return;
    }
    setSavingEdit(true);
    try {
      const res = await fetch(
        `/api/admin/chat/groups/${encodeURIComponent(groupId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: editTitle.trim(),
            description: editDescription.trim() || null,
            member_ids: editMemberIds,
          }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Could not save group updates.",
        });
        return;
      }
      setEditingGroupId(null);
      setFeedback({ type: "success", message: "Custom group updated." });
      setReloadNonce((n) => n + 1);
      onMutated();
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to update group.",
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteGroup(groupId: string) {
    setDeletingGroupId(groupId);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/chat/groups/${encodeURIComponent(groupId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Could not delete group.",
        });
        return;
      }
      setConfirmDeleteId(null);
      if (modRoomId === groupId) setModRoomId("");
      setFeedback({ type: "success", message: "Custom group deleted." });
      setReloadNonce((n) => n + 1);
      onMutated();
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to delete group.",
      });
    } finally {
      setDeletingGroupId(null);
    }
  }

  async function handleSoftDeleteMessage(messageId: string) {
    setModDeletingId(messageId);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/chat/messages/${encodeURIComponent(messageId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Could not delete message.",
        });
        return;
      }
      setModMessages((prev) => prev.filter((m) => m.id !== messageId));
      setFeedback({
        type: "success",
        message: "Message removed from room view and logged in Audit Log.",
      });
      onMutated();
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to delete message.",
      });
    } finally {
      setModDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-8 text-sm text-[#475569]">
        <Loader2 className="h-4 w-4 animate-spin text-[#1B3B8C]" />
        <span>Loading Groups &amp; Chat console...</span>
      </div>
    );
  }

  if (!schemaReady) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
        Apply{" "}
        <code className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-xs">
          supabase/migrations/022_student_communication_and_chat.sql
        </code>{" "}
        in Supabase to activate custom study groups, broadcast rooms, and
        message moderation.
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
        >
          {error}
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-xs sm:text-sm ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
          }`}
        >
          <div className="flex items-start gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 1. Create Custom Group (Full Width) */}
      <form
        onSubmit={handleCreateGroup}
        className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Create Custom Group
            </h2>
            <p className="mt-0.5 text-xs text-[#475569]">
              Hand-pick any mix of students across any courses. Your admin
              account is automatically added as group administrator.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Group Meta (Left 4/12) */}
          <div className="space-y-4 xl:col-span-4">
            <div>
              <label
                htmlFor="new-chat-group-title"
                className="block text-xs font-semibold text-[#0F172A] uppercase"
              >
                Group Title
              </label>
              <input
                id="new-chat-group-title"
                type="text"
                required
                maxLength={120}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Weekend Lab Study Group"
                className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-chat-group-desc"
                className="block text-xs font-semibold text-[#0F172A] uppercase"
              >
                Description (Optional)
              </label>
              <textarea
                id="new-chat-group-desc"
                rows={3}
                maxLength={500}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Topic focus, meeting schedule, or instructions..."
                className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:outline-none"
              />
            </div>

            <div className="rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-3.5 text-xs text-[#1E3A8A]">
              Selected students:{" "}
              <span className="font-mono font-semibold tabular-nums">
                {selectedIds.length}
              </span>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>{creating ? "Creating..." : "Create Custom Group"}</span>
            </button>
          </div>

          {/* Searchable Multi-Select Student Checklist (Right 8/12) */}
          <div className="space-y-3 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search students by name, email, or course..."
                  className="block w-full rounded-md border border-[#CBD5E1] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs text-[#0F172A] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIds((prev) =>
                      Array.from(
                        new Set([...prev, ...filteredStudents.map((s) => s.id)])
                      )
                    )
                  }
                  className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 font-medium text-[#1B3B8C] hover:bg-[#EFF4FC]"
                >
                  Select Visible
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 font-medium text-[#475569] hover:bg-[#FAF9F6]"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-2">
              {filteredStudents.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">
                  No students match your search.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {filteredStudents.map((student) => {
                    const checked = selectedIds.includes(student.id);
                    return (
                      <label
                        key={student.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-3 text-xs transition-colors ${
                          checked
                            ? "border-[#1B3B8C] bg-[#EFF4FC]"
                            : "border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#94A3B8]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleNewStudent(student.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#1B3B8C]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[#0F172A]">
                            {student.fullName}
                          </p>
                          <p className="truncate text-[11px] text-[#64748B]">
                            {student.email}
                          </p>
                          {student.courses.length > 0 ? (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {student.courses.map((c) => (
                                <span
                                  key={c}
                                  className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] text-[#334155]"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-1 text-[10px] text-[#94A3B8]">
                              No enrolled courses yet
                            </p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>

      {/* 2. Manage Custom Groups & Broadcast Rooms */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Custom Groups List */}
        <section className="space-y-4 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <h2 className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-[#0F172A]">
              <Users className="h-5 w-5 text-[#B45309]" />
              <span>Custom Groups ({customGroups.length})</span>
            </h2>
          </div>

          {customGroups.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64748B]">
              No custom admin groups created yet. Use the builder above to form
              your first group.
            </p>
          ) : (
            <div className="space-y-3">
              {customGroups.map((group) => {
                const isEditing = editingGroupId === group.id;
                const isConfirmDelete = confirmDeleteId === group.id;
                return (
                  <div
                    key={group.id}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#0F172A]">
                          {group.title}
                        </h3>
                        {group.description && (
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {group.description}
                          </p>
                        )}
                        <p className="mt-1 font-mono text-[11px] text-[#64748B] tabular-nums">
                          {group.memberCount} member
                          {group.memberCount === 1 ? "" : "s"} &middot; Updated{" "}
                          {formatDateTime(group.updatedAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/messages?room=${encodeURIComponent(group.id)}`}
                          className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setModRoomId((prev) =>
                              prev === group.id ? "" : group.id
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
                        >
                          <MessageSquare className="h-3 w-3" />
                          <span>Moderate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            isEditing
                              ? setEditingGroupId(null)
                              : openInlineEdit(group)
                          }
                          className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>{isEditing ? "Close" : "Edit"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(group.id)}
                          className="inline-flex items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2]"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {isConfirmDelete && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                        <span>
                          Delete &quot;{group.title}&quot; and all its messages?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingGroupId === group.id}
                            onClick={() => void handleDeleteGroup(group.id)}
                            className="rounded bg-[#991B1B] px-3 py-1 font-semibold text-[#FFFFFF] hover:bg-[#7F1D1D] disabled:opacity-60"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1 font-medium text-[#0F172A]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {isEditing && (
                      <div className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={120}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            aria-label="Edit group title"
                            className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs text-[#0F172A]"
                          />
                          <input
                            type="text"
                            maxLength={500}
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Description (optional)"
                            aria-label="Edit group description"
                            className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs text-[#0F172A]"
                          />
                        </div>

                        <div className="relative">
                          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                          <input
                            type="search"
                            value={editSearch}
                            onChange={(e) => setEditSearch(e.target.value)}
                            placeholder="Filter members..."
                            className="w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-1.5 pr-3 pl-8 text-xs text-[#0F172A]"
                          />
                        </div>

                        <div className="max-h-56 overflow-y-auto rounded-md border border-[#CBD5E1] bg-[#FFFFFF] p-2">
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {filteredEditStudents.map((s) => {
                              const checked = editMemberIds.includes(s.id);
                              return (
                                <label
                                  key={s.id}
                                  className={`flex cursor-pointer items-center gap-2 rounded border px-2.5 py-1.5 text-xs ${
                                    checked
                                      ? "border-[#1B3B8C] bg-[#EFF4FC]"
                                      : "border-[#E2E8F0] hover:bg-[#FAF9F6]"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleEditStudent(s.id)}
                                    className="h-3.5 w-3.5 accent-[#1B3B8C]"
                                  />
                                  <span className="truncate font-medium text-[#0F172A]">
                                    {s.fullName}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingGroupId(null)}
                            className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => void handleSaveGroupEdit(group.id)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
                          >
                            {savingEdit ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}
                            <span>Save Group ({editMemberIds.length})</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Official Course Broadcast Rooms */}
        <section className="space-y-4 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 xl:col-span-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-[#0F172A]">
              <Megaphone className="h-5 w-5 text-[#1B3B8C]" />
              <span>Broadcast Rooms ({broadcastRooms.length})</span>
            </h2>
          </div>

          <div className="space-y-3">
            {broadcastRooms.map((room) => (
              <div
                key={room.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0F172A]">
                    {room.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#64748B] tabular-nums">
                    {room.memberCount} enrolled student
                    {room.memberCount === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/messages?room=${encodeURIComponent(room.id)}`}
                    className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setModRoomId((prev) => (prev === room.id ? "" : room.id))
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
                  >
                    <MessageSquare className="h-3 w-3" />
                    <span>Moderate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Full-Width Inline Message Moderation Panel */}
      {modRoomId && (
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                Message Moderation —{" "}
                {[...customGroups, ...broadcastRooms].find(
                  (r) => r.id === modRoomId
                )?.title ?? "Selected Room"}
              </h3>
              <p className="text-xs text-[#64748B]">
                Soft-deleting sets deleted_at and hides the message immediately
                for all participants in real time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setModRoomId("");
                setModMessages([]);
              }}
              className="rounded border border-[#CBD5E1] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#0F172A]"
            >
              Close Moderation
            </button>
          </div>

          {modLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-[#475569]">
              <Loader2 className="h-4 w-4 animate-spin text-[#1B3B8C]" />
              Loading messages...
            </div>
          ) : modMessages.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64748B]">
              No active messages in this room.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
              {modMessages.map((msg) => (
                <li
                  key={msg.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3 text-xs sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        {msg.senderName}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#64748B]">
                        {formatDateTime(msg.createdAt)}
                      </span>
                    </div>
                    {msg.body && (
                      <p className="whitespace-pre-wrap break-words text-[#334155]">
                        {msg.body}
                      </p>
                    )}
                    {msg.attachmentUrl && (
                      <a
                        href={msg.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-1 text-[11px] font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                      >
                        <FileText className="h-3 w-3" />
                        <span>
                          {msg.attachmentName || "Attachment"} (
                          {formatFileSize(msg.attachmentSizeBytes)})
                        </span>
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={modDeletingId === msg.id}
                    onClick={() => void handleSoftDeleteMessage(msg.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
