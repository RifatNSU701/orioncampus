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

interface CmsCourse {
  id: string;
  slug: string;
  title: string;
}

interface CmsModule {
  id: string;
  course_id?: string;
  course_slug?: string;
  course_title?: string;
  year_number?: number;
  module_number: number;
  title: string;
  phase_title: string;
}

function getCourseBadge(courseSlug?: string): string {
  if (courseSlug === "complete-cybersecurity-mastery") return "CYB";
  if (courseSlug === "complete-isad-mastery") return "ISAD";
  if (courseSlug === "complete-networking-mastery") return "NET";
  return "CRS";
}

interface CmsLesson {
  id: string;
  module_id: string;
  slug: string;
  title: string;
  content_markdown: string;
  key_takeaways: string[];
  order_index: number;
}

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminLessonsCms({
  onMutated,
}: {
  onMutated?: () => void;
}) {
  const [courses, setCourses] = useState<CmsCourse[]>([]);
  const [modules, setModules] = useState<CmsModule[]>([]);
  const [lessons, setLessons] = useState<CmsLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [moduleFilter, setModuleFilter] = useState("all");

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [formModuleId, setFormModuleId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formOrderIndex, setFormOrderIndex] = useState(1);
  const [formMarkdown, setFormMarkdown] = useState("");
  const [formTakeaways, setFormTakeaways] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<CmsLesson | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/cms/lessons", { cache: "no-store" });
        const payload = (await res.json()) as {
          courses?: CmsCourse[];
          modules?: CmsModule[];
          lessons?: CmsLesson[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(payload.error || "Could not load lessons.");
          return;
        }
        setCourses(payload.courses ?? []);
        setModules(payload.modules ?? []);
        setLessons(payload.lessons ?? []);
      } catch {
        if (!cancelled) {
          setLoadError("Could not reach the server to load lessons.");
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

  async function reloadLessons() {
    const res = await fetch("/api/admin/cms/lessons", { cache: "no-store" });
    const payload = (await res.json()) as {
      courses?: CmsCourse[];
      modules?: CmsModule[];
      lessons?: CmsLesson[];
      error?: string;
    };
    if (res.ok) {
      setCourses(payload.courses ?? []);
      setModules(payload.modules ?? []);
      setLessons(payload.lessons ?? []);
    }
  }

  const moduleMap = useMemo(() => {
    const map = new Map<string, CmsModule>();
    for (const mod of modules) map.set(mod.id, mod);
    return map;
  }, [modules]);

  const modulesForCourseFilter = useMemo(() => {
    if (courseFilter === "all") return modules;
    return modules.filter((mod) => mod.course_id === courseFilter);
  }, [modules, courseFilter]);

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons.filter((lesson) => {
      const mod = moduleMap.get(lesson.module_id);
      if (courseFilter !== "all" && mod?.course_id !== courseFilter) {
        return false;
      }
      if (moduleFilter !== "all" && lesson.module_id !== moduleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.slug.toLowerCase().includes(q) ||
        (mod?.title.toLowerCase().includes(q) ?? false)
      );
    });
  }, [lessons, search, courseFilter, moduleFilter, moduleMap]);

  function openCreate() {
    setEditingId(null);
    setSlugTouched(false);
    setEditorTab("write");
    setFormModuleId(modules[0]?.id ?? "");
    setFormTitle("");
    setFormSlug("");
    setFormOrderIndex(1);
    setFormMarkdown(
      "## Plain-English Overview\n\nExplain the topic clearly here.\n\n> **Simple Analogy:** Share an everyday comparison.\n\n## Real-World Commands / Configuration Example\n\n```text\n# Example command\n```\n\n> **Interview Tip:** Highlight the most common interview question."
    );
    setFormTakeaways([""]);
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(lesson: CmsLesson) {
    setEditingId(lesson.id);
    setSlugTouched(true);
    setEditorTab("write");
    setFormModuleId(lesson.module_id);
    setFormTitle(lesson.title);
    setFormSlug(lesson.slug);
    setFormOrderIndex(lesson.order_index || 1);
    setFormMarkdown(lesson.content_markdown);
    setFormTakeaways(
      lesson.key_takeaways.length > 0 ? [...lesson.key_takeaways] : [""]
    );
    setFormError("");
    setEditorOpen(true);
  }

  async function handleSave() {
    setFormError("");
    const cleanedTakeaways = formTakeaways
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (!formModuleId) {
      setFormError("Please choose a module.");
      return;
    }
    if (!formTitle.trim()) {
      setFormError("Lesson title is required.");
      return;
    }
    if (!formSlug.trim()) {
      setFormError("Lesson slug is required.");
      return;
    }
    if (!formMarkdown.trim()) {
      setFormError("Lesson Markdown content cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch("/api/admin/cms/lessons", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          module_id: formModuleId,
          title: formTitle.trim(),
          slug: toSlug(formSlug),
          order_index: formOrderIndex,
          content_markdown: formMarkdown,
          key_takeaways: cleanedTakeaways,
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(payload.error || "Could not save lesson.");
        return;
      }

      await reloadLessons();
      onMutated?.();
      setEditorOpen(false);
      setFeedback({
        type: "success",
        message: editingId
          ? "Lesson updated and live course pages revalidated."
          : "Lesson created and live course pages revalidated.",
      });
    } catch {
      setFormError("Could not reach the server to save this lesson.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/cms/lessons?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "Could not delete lesson.",
        });
        setDeleteTarget(null);
        return;
      }
      await reloadLessons();
      onMutated?.();
      setFeedback({
        type: "success",
        message: `Deleted lesson "${deleteTarget.title}".`,
      });
      setDeleteTarget(null);
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to delete lesson.",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
        Loading lessons CMS...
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
            className="opacity-70 hover:opacity-100"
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
                placeholder="Search lessons..."
                aria-label="Search lessons"
                className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A]"
              />
            </div>

            {courses.length > 1 && (
              <select
                value={courseFilter}
                onChange={(e) => {
                  setCourseFilter(e.target.value);
                  setModuleFilter("all");
                }}
                aria-label="Filter by course"
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
              >
                <option value="all">All Courses ({lessons.length})</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.slug === "complete-cybersecurity-mastery"
                      ? "Cybersecurity"
                      : course.slug === "complete-networking-mastery"
                        ? "Networking"
                        : course.title}
                  </option>
                ))}
              </select>
            )}

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Filter by module"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] sm:max-w-xs"
            >
              <option value="all">
                All Modules ({modulesForCourseFilter.length})
              </option>
              {modulesForCourseFilter.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  [{getCourseBadge(mod.course_slug)}
                  {mod.course_slug === "complete-cybersecurity-mastery"
                    ? ` C${mod.year_number ?? 1}`
                    : ""}
                  ] M{String(mod.module_number).padStart(2, "0")}: {mod.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Lesson</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-5 py-3">Module #</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Takeaways</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredLessons.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#475569]"
                  >
                    No lessons match your current filter.
                  </td>
                </tr>
              ) : (
                filteredLessons.map((lesson) => {
                  const mod = moduleMap.get(lesson.module_id);
                  return (
                    <tr key={lesson.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold whitespace-nowrap text-[#1B3B8C]">
                        {mod ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                mod.course_slug ===
                                "complete-cybersecurity-mastery"
                                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                  : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                              }`}
                            >
                              {getCourseBadge(mod.course_slug)}
                            </span>
                            {mod.course_slug ===
                              "complete-cybersecurity-mastery" && (
                              <span className="text-[10px] text-[#64748B]">
                                C{mod.year_number ?? 1}
                              </span>
                            )}
                            <span>
                              M{String(mod.module_number).padStart(2, "0")}
                            </span>
                          </span>
                        ) : (
                          "--"
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                        {lesson.title}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#475569]">
                        {lesson.slug}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#334155] tabular-nums">
                        {lesson.key_takeaways.length}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(lesson)}
                            className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <Link
                            href={`/course/${lesson.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                          >
                            <ExternalLink
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>View Live</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(lesson)}
                            className="inline-flex items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2]"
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

      {/* Full-Width Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                {editingId ? "Edit Lesson" : "Create New Lesson"}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="rounded p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm text-[#92400E]"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-5">
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Module
                  </label>
                  <select
                    value={formModuleId}
                    onChange={(e) => setFormModuleId(e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {modules.map((mod) => (
                      <option key={mod.id} value={mod.id}>
                        [{getCourseBadge(mod.course_slug)}
                        {mod.course_slug === "complete-cybersecurity-mastery"
                          ? ` C${mod.year_number ?? 1}`
                          : ""}
                        ] M{String(mod.module_number).padStart(2, "0")} —{" "}
                        {mod.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-5">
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
                    placeholder="Lesson title"
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formOrderIndex}
                    onChange={(e) =>
                      setFormOrderIndex(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>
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
                  placeholder="m01-lesson-slug"
                  className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                />
              </div>

              {/* Write / Live Preview */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Lesson Markdown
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
                    rows={14}
                    value={formMarkdown}
                    onChange={(e) => setFormMarkdown(e.target.value)}
                    className="block w-full rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-4 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                ) : (
                  <div className="max-h-[420px] overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-6">
                    <LessonMarkdown content={formMarkdown} />
                  </div>
                )}
              </div>

              {/* Dynamic Key Takeaways */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Key Takeaways ({formTakeaways.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormTakeaways((prev) => [...prev, ""])}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Bullet
                  </button>
                </div>
                <div className="space-y-2">
                  {formTakeaways.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) =>
                          setFormTakeaways((prev) =>
                            prev.map((row, i) =>
                              i === idx ? e.target.value : row
                            )
                          )
                        }
                        placeholder={`Takeaway #${idx + 1}`}
                        className="block flex-1 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormTakeaways((prev) =>
                            prev.length > 1
                              ? prev.filter((_, i) => i !== idx)
                              : [""]
                          )
                        }
                        aria-label="Remove takeaway"
                        className="rounded border border-[#E2E8F0] p-2 text-[#64748B] hover:border-[#FECACA] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] bg-[#FAF9F6] px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditorOpen(false)}
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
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
                <span>{editingId ? "Save Changes" : "Create Lesson"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
              Delete lesson?
            </h3>
            <p className="mt-2 text-sm text-[#475569]">
              This will permanently delete{" "}
              <strong className="text-[#0F172A]">{deleteTarget.title}</strong>{" "}
              from the course curriculum.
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
