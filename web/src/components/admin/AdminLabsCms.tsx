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

interface CmsCourse {
  id: string;
  slug: string;
  title: string;
}

interface CmsModule {
  id: string;
  course_slug?: string;
  course_title?: string;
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

interface CmsLab {
  id: string;
  module_id: string;
  slug: string;
  title: string;
  lab_type: string;
  instructions_markdown: string;
  config: Record<string, unknown>;
  has_flag: boolean;
}

const LAB_TYPES = [
  "subnetting",
  "packet_flow",
  "cli_terminal",
  "ctf",
  "quiz",
] as const;

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminLabsCms({ onMutated }: { onMutated?: () => void }) {
  const [courses, setCourses] = useState<CmsCourse[]>([]);
  const [modules, setModules] = useState<CmsModule[]>([]);
  const [labs, setLabs] = useState<CmsLab[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formModuleId, setFormModuleId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formLabType, setFormLabType] = useState<string>("quiz");
  const [formInstructions, setFormInstructions] = useState("");
  const [formConfigText, setFormConfigText] = useState("{}");
  const [formNewFlag, setFormNewFlag] = useState("");
  const [formHasFlag, setFormHasFlag] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<CmsLab | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/cms/labs", { cache: "no-store" });
        const payload = (await res.json()) as {
          courses?: CmsCourse[];
          modules?: CmsModule[];
          labs?: CmsLab[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(payload.error || "Could not load labs.");
          return;
        }
        setCourses(payload.courses ?? []);
        setModules(payload.modules ?? []);
        setLabs(payload.labs ?? []);
      } catch {
        if (!cancelled) {
          setLoadError("Could not reach the server to load labs.");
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

  async function reloadLabs() {
    const res = await fetch("/api/admin/cms/labs", { cache: "no-store" });
    const payload = (await res.json()) as {
      courses?: CmsCourse[];
      modules?: CmsModule[];
      labs?: CmsLab[];
    };
    if (res.ok) {
      setCourses(payload.courses ?? []);
      setModules(payload.modules ?? []);
      setLabs(payload.labs ?? []);
    }
  }

  const moduleMap = useMemo(() => {
    const map = new Map<string, CmsModule>();
    for (const mod of modules) map.set(mod.id, mod);
    return map;
  }, [modules]);

  const jsonValidationError = useMemo(() => {
    try {
      const parsed = JSON.parse(formConfigText) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return "Config must be a JSON object (wrapped in { ... }).";
      }
      return "";
    } catch (err) {
      return err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON syntax.";
    }
  }, [formConfigText]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labs.filter((lab) => {
      const mod = moduleMap.get(lab.module_id);
      if (courseFilter !== "all" && mod?.course_slug !== courseFilter) {
        return false;
      }
      if (typeFilter !== "all" && lab.lab_type !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lab.title.toLowerCase().includes(q) ||
        lab.slug.toLowerCase().includes(q)
      );
    });
  }, [labs, search, courseFilter, typeFilter, moduleMap]);

  function openCreate() {
    setEditingId(null);
    setSlugTouched(false);
    setFormModuleId(modules[0]?.id ?? "");
    setFormTitle("");
    setFormSlug("");
    setFormLabType("quiz");
    setFormInstructions("Complete this hands-on Networking exercise.");
    setFormConfigText(JSON.stringify({ passing_score: 80, questions: [] }, null, 2));
    setFormNewFlag("");
    setFormHasFlag(false);
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(lab: CmsLab) {
    setEditingId(lab.id);
    setSlugTouched(true);
    setFormModuleId(lab.module_id);
    setFormTitle(lab.title);
    setFormSlug(lab.slug);
    setFormLabType(lab.lab_type);
    setFormInstructions(lab.instructions_markdown);
    setFormConfigText(JSON.stringify(lab.config ?? {}, null, 2));
    setFormNewFlag("");
    setFormHasFlag(lab.has_flag);
    setFormError("");
    setEditorOpen(true);
  }

  async function handleSave() {
    setFormError("");
    if (jsonValidationError) {
      setFormError(jsonValidationError);
      return;
    }
    if (!formModuleId || !formTitle.trim() || !formSlug.trim()) {
      setFormError("Module, title, and slug are required.");
      return;
    }
    if (!formInstructions.trim()) {
      setFormError("Lab instructions cannot be empty.");
      return;
    }

    const parsedConfig = JSON.parse(formConfigText) as Record<string, unknown>;

    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms/labs", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          module_id: formModuleId,
          title: formTitle.trim(),
          slug: toSlug(formSlug),
          lab_type: formLabType,
          instructions_markdown: formInstructions.trim(),
          config: parsedConfig,
          new_flag: formNewFlag.trim() || undefined,
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(payload.error || "Could not save lab.");
        return;
      }

      await reloadLabs();
      onMutated?.();
      setEditorOpen(false);
      setFeedback({
        type: "success",
        message: editingId
          ? "Lab updated and Practice Arena revalidated."
          : "Lab created and Practice Arena revalidated.",
      });
    } catch {
      setFormError("Could not reach the server to save this lab.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/cms/labs?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: payload.error || "Could not delete lab.",
        });
        setDeleteTarget(null);
        return;
      }
      await reloadLabs();
      onMutated?.();
      setFeedback({
        type: "success",
        message: `Deleted lab "${deleteTarget.title}".`,
      });
      setDeleteTarget(null);
    } catch {
      setFeedback({
        type: "error",
        message: "Could not reach the server to delete lab.",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
        Loading Labs CMS...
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
                placeholder="Search labs..."
                aria-label="Search labs"
                className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2 pr-3.5 pl-10 text-sm text-[#0F172A]"
              />
            </div>

            {courses.length > 0 && (
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter by course"
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
              >
                <option value="all">All Courses ({labs.length})</option>
                {courses.map((course) => (
                  <option key={course.slug} value={course.slug}>
                    {course.title}
                  </option>
                ))}
              </select>
            )}

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by lab type"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
            >
              <option value="all">All Types</option>
              {LAB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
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
            <span>New Lab</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-5 py-3">Module #</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Flag Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredLabs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#475569]"
                  >
                    No labs match your current filter.
                  </td>
                </tr>
              ) : (
                filteredLabs.map((lab) => {
                  const mod = moduleMap.get(lab.module_id);
                  return (
                    <tr key={lab.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#1B3B8C]">
                        <div className="flex items-center gap-1.5">
                          {mod?.course_slug && (
                            <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-1.5 py-0.5 text-[10px] font-semibold text-[#1B3B8C]">
                              {getCourseBadge(mod.course_slug)}
                            </span>
                          )}
                          <span>
                            {mod
                              ? `M${String(mod.module_number).padStart(2, "0")}`
                              : "--"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                        {lab.title}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#334155]">
                          {lab.lab_type}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {lab.has_flag ? (
                          <span className="inline-flex rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                            Set
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                            None
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(lab)}
                            className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <Link
                            href={`/labs/${lab.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Launch</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(lab)}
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

      {/* Lab Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                {editingId ? "Edit Practice Lab" : "Create New Practice Lab"}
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
                    Module
                  </label>
                  <select
                    value={formModuleId}
                    onChange={(e) => setFormModuleId(e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {modules.map((mod) => (
                      <option key={mod.id} value={mod.id}>
                        M{String(mod.module_number).padStart(2, "0")} —{" "}
                        {mod.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Lab Type
                  </label>
                  <select
                    value={formLabType}
                    onChange={(e) => setFormLabType(e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  >
                    {LAB_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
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
                  Instructions Markdown
                </label>
                <textarea
                  rows={3}
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                  className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FAF9F6] p-3 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    Lab Config (JSON Object)
                  </label>
                  {jsonValidationError ? (
                    <span className="text-xs font-medium text-[#B45309]">
                      {jsonValidationError}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#15803D]">
                      Valid JSON
                    </span>
                  )}
                </div>
                <textarea
                  rows={10}
                  value={formConfigText}
                  onChange={(e) => setFormConfigText(e.target.value)}
                  className={`mt-1.5 block w-full rounded-lg border p-4 font-mono text-xs leading-relaxed text-[#0F172A] focus:bg-[#FFFFFF] focus:outline-none ${
                    jsonValidationError
                      ? "border-[#B45309] bg-[#FFFBEB]"
                      : "border-[#CBD5E1] bg-[#FAF9F6] focus:border-[#1B3B8C]"
                  }`}
                />
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <label className="block text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                  Set / Rotate Secret Flag (ORION&#123;...&#125;)
                </label>
                <p className="mt-1 text-xs text-[#475569]">
                  {formHasFlag
                    ? "A hashed flag is already saved on the server. Leave blank to keep it unchanged, or enter a new flag to rotate it."
                    : "Optional. Enter a flag to hash with SHA-256 on the server before saving. Plaintext is never stored or returned."}
                </p>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={formNewFlag}
                  onChange={(e) => setFormNewFlag(e.target.value)}
                  placeholder="ORION{...}"
                  className="mt-2.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A]"
                />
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
                disabled={saving || Boolean(jsonValidationError)}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{editingId ? "Save Changes" : "Create Lab"}</span>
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
              Delete lab?
            </h3>
            <p className="mt-2 text-sm text-[#475569]">
              This will permanently delete{" "}
              <strong className="text-[#0F172A]">{deleteTarget.title}</strong>{" "}
              from the Practice Arena.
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
