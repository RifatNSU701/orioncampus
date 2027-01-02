"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { LessonMarkdown } from "@/components/LessonMarkdown";

interface CmsSector {
  id: string;
  slug: string;
  title: string;
  status: string;
}

interface CmsTopic {
  id: string;
  sector_id: string;
  slug: string;
  title: string;
  summary: string;
  content_markdown: string;
  tags: string[];
  read_count: number;
  related_lesson_id: string | null;
}

interface LightLesson {
  id: string;
  title: string;
  slug: string;
}

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminTopicsCms({
  onMutated,
}: {
  onMutated?: () => void;
}) {
  const [sectors, setSectors] = useState<CmsSector[]>([]);
  const [topics, setTopics] = useState<CmsTopic[]>([]);
  const [lessons, setLessons] = useState<LightLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState("all");

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [formSectorId, setFormSectorId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formSummary, setFormSummary] = useState("");
  const [formMarkdown, setFormMarkdown] = useState("");
  const [formTags, setFormTags] = useState("");
  const [formLessonId, setFormLessonId] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<CmsTopic | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/cms/topics", { cache: "no-store" });
        const payload = (await res.json()) as {
          sectors?: CmsSector[];
          topics?: CmsTopic[];
          lessons?: LightLesson[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(payload.error || "Could not load topics.");
          return;
        }
        setSectors(payload.sectors ?? []);
        setTopics(payload.topics ?? []);
        setLessons(payload.lessons ?? []);
      } catch {
        if (!cancelled) {
          setLoadError("Could not reach the server to load topics.");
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

  async function reloadTopics() {
    const res = await fetch("/api/admin/cms/topics", { cache: "no-store" });
    const payload = (await res.json()) as {
      sectors?: CmsSector[];
      topics?: CmsTopic[];
      lessons?: LightLesson[];
    };
    if (res.ok) {
      setSectors(payload.sectors ?? []);
      setTopics(payload.topics ?? []);
      setLessons(payload.lessons ?? []);
    }
  }

  const sectorMap = useMemo(() => {
    const map = new Map<string, CmsSector>();
    for (const s of sectors) map.set(s.id, s);
    return map;
  }, [sectors]);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((topic) => {
      if (sectorFilter !== "all" && topic.sector_id !== sectorFilter) {
        return false;
      }
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q) ||
        topic.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [topics, search, sectorFilter]);

  function openCreate() {
    setEditingId(null);
    setSlugTouched(false);
    setEditorTab("write");
    setFormSectorId(sectors[0]?.id ?? "");
    setFormTitle("");
    setFormSlug("");
    setFormSummary("");
    setFormMarkdown("## Quick Guide\n\nExplain this topic in plain English.");
    setFormTags("");
    setFormLessonId("");
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(topic: CmsTopic) {
    setEditingId(topic.id);
    setSlugTouched(true);
    setEditorTab("write");
    setFormSectorId(topic.sector_id);
    setFormTitle(topic.title);
    setFormSlug(topic.slug);
    setFormSummary(topic.summary);
    setFormMarkdown(topic.content_markdown);
    setFormTags(topic.tags.join(", "));
    setFormLessonId(topic.related_lesson_id ?? "");
    setFormError("");
    setEditorOpen(true);
  }

  async function handleSave() {
    setFormError("");
    if (!formSectorId) {
      setFormError("Please select a sector.");
      return;
    }
    if (!formTitle.trim() || !formSlug.trim() || !formSummary.trim()) {
      setFormError("Title, slug, and summary are required.");
      return;
    }
    if (!formMarkdown.trim()) {
      setFormError("Topic Markdown content cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms/topics", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          sector_id: formSectorId,
          title: formTitle.trim(),
          slug: toSlug(formSlug),
          summary: formSummary.trim(),
          content_markdown: formMarkdown,
          tags: formTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          related_lesson_id: formLessonId || null,
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(payload.error || "Could not save topic.");
        return;
      }

      await reloadTopics();
      onMutated?.();
      setEditorOpen(false);
      setFeedback({
        type: "success",
        message: editingId
          ? "Topic updated and Topic Library revalidated."
          : "Topic created and Topic Library revalidated.",
      });
    } catch {
      setFormError("Could not reach the server to save this topic.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/cms/topics?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "Could not delete topic.",
        });
        setDeleteTarget(null);
        return;
      }
      await reloadTopics();
      onMutated?.();
      setFeedback({
        type: "success",
        message: `Deleted topic "${deleteTarget.title}".`,
      });
      setDeleteTarget(null);
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to delete topic.",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
        Loading Topic Library CMS...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
        {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-lg border p-4 text-sm ${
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
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between">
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
                placeholder="Search topics or tags..."
                aria-label="Search topics"
                className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A]"
              />
            </div>

            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              aria-label="Filter by sector"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
            >
              <option value="all">All Sectors ({topics.length})</option>
              {sectors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Topic</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-5 py-3">Title</th>
                <th className="px-4 py-3">Sector</th>
                <th className="px-4 py-3">Tags</th>
                <th className="px-4 py-3">Reads</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredTopics.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#475569]"
                  >
                    No topics match your current filter.
                  </td>
                </tr>
              ) : (
                filteredTopics.map((topic) => {
                  const sector = sectorMap.get(topic.sector_id);
                  return (
                    <tr key={topic.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#0F172A]">
                          {topic.title}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">
                          {topic.summary}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#334155]">
                        {sector?.title ?? "Unknown"}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {topic.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] text-[#475569]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#334155] tabular-nums">
                        {topic.read_count}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(topic)}
                            className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <Link
                            href={`/topics/${topic.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>View Live</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(topic)}
                            className="inline-flex items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="h-3 w-3" />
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

      {/* Topic Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                {editingId ? "Edit Topic" : "Create New Topic"}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="rounded p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm text-[#92400E]"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Sector
                  </label>
                  <select
                    value={formSectorId}
                    onChange={(e) => setFormSectorId(e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {sectors.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Linked Course Lesson (Optional)
                  </label>
                  <select
                    value={formLessonId}
                    onChange={(e) => setFormLessonId(e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    <option value="">None</option>
                    {lessons.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormTitle(val);
                      if (!slugTouched) setFormSlug(toSlug(val));
                    }}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={formSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setFormSlug(e.target.value);
                    }}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                  Summary
                </label>
                <input
                  type="text"
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  placeholder="One crisp plain-English sentence shown in search cards."
                  className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="subnetting, cidr, ipv4"
                  className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Markdown Content
                  </span>
                  <div className="flex rounded-md border border-[#E2E8F0] bg-[#FAF9F6] p-0.5">
                    <button
                      type="button"
                      onClick={() => setEditorTab("write")}
                      className={`rounded px-3 py-1 text-xs font-medium ${
                        editorTab === "write"
                          ? "bg-[#FFFFFF] text-[#1B3B8C]"
                          : "text-[#475569]"
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("preview")}
                      className={`rounded px-3 py-1 text-xs font-medium ${
                        editorTab === "preview"
                          ? "bg-[#FFFFFF] text-[#1B3B8C]"
                          : "text-[#475569]"
                      }`}
                    >
                      Live Preview
                    </button>
                  </div>
                </div>
                {editorTab === "write" ? (
                  <textarea
                    rows={12}
                    value={formMarkdown}
                    onChange={(e) => setFormMarkdown(e.target.value)}
                    className="block w-full rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-4 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                ) : (
                  <div className="max-h-[380px] overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-6">
                    <LessonMarkdown content={formMarkdown} />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] bg-[#FAF9F6] px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditorOpen(false)}
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{editingId ? "Save Changes" : "Create Topic"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
              Delete topic?
            </h3>
            <p className="mt-2 text-sm text-[#475569]">
              This will permanently delete{" "}
              <strong className="text-[#0F172A]">{deleteTarget.title}</strong>{" "}
              from the Topic Library.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDeleteConfirm()}
                className="inline-flex items-center gap-2 rounded-md bg-[#991B1B] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#7F1D1D] disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
