"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  UserCheck,
  UserMinus,
} from "lucide-react";
import type { AdminExamAttemptRow, AdminUserRow } from "@/lib/admin-data";
import { DEFAULT_COUNTRY_CODE } from "@/lib/country-codes";
import { CountryCodeSelect } from "@/components/CountryCodeSelect";

const OCCUPATION_PRESETS = [
  "Student",
  "Job Seeker",
  "Working Professional",
  "Educator",
  "Researcher",
  "Entrepreneur",
  "Other",
] as const;

const GENDER_OPTIONS = [
  "Male",
  "Female",
  "Non-binary",
  "Prefer not to say",
] as const;

function resolveInitialOccupation(saved: string | null): {
  selectValue: string;
  customValue: string;
} {
  const clean = saved?.trim() ?? "";
  if (!clean) return { selectValue: "", customValue: "" };
  const match = OCCUPATION_PRESETS.find(
    (item) => item !== "Other" && item.toLowerCase() === clean.toLowerCase()
  );
  if (match) return { selectValue: match, customValue: "" };
  return { selectValue: "Other", customValue: clean };
}

function getInitials(name: string | null, email: string): string {
  const source = name?.trim() || email.split("@")[0] || "ST";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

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

interface AdminStudentDossierDrawerProps {
  user: AdminUserRow;
  examAttempts: AdminExamAttemptRow[];
  isSelf: boolean;
  isBusy: boolean;
  profileSchemaReady: boolean;
  onClose: () => void;
  onProfileSaved: (message: string) => Promise<void>;
  onAction: (
    action: "suspend" | "activate" | "mark_completed" | "revoke_completed"
  ) => Promise<void>;
  onRequestConfirm: (action: "reset_progress" | "delete_user") => void;
}

export function AdminStudentDossierDrawer({
  user,
  examAttempts,
  isSelf,
  isBusy,
  profileSchemaReady,
  onClose,
  onProfileSaved,
  onAction,
  onRequestConfirm,
}: AdminStudentDossierDrawerProps) {
  const initialOcc = resolveInitialOccupation(user.occupation);

  const [fullName, setFullName] = useState(user.full_name ?? "");
  const [countryCode, setCountryCode] = useState(
    user.phone_country_code || DEFAULT_COUNTRY_CODE
  );
  const [phoneNumber, setPhoneNumber] = useState(user.phone_number ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(user.date_of_birth ?? "");
  const [gender, setGender] = useState(user.gender ?? "");
  const [occupationSelect, setOccupationSelect] = useState(
    initialOcc.selectValue
  );
  const [customOccupation, setCustomOccupation] = useState(
    initialOcc.customValue
  );
  const [institute, setInstitute] = useState(user.institute ?? "");

  const [savingProfile, setSavingProfile] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const [courseBusyKey, setCourseBusyKey] = useState<string | null>(null);
  const [confirmCourseAction, setConfirmCourseAction] = useState<{
    courseId: string;
    courseTitle: string;
    action: "reset_course" | "reset_evaluation";
  } | null>(null);
  const [issueCertTarget, setIssueCertTarget] = useState<{
    courseId: string;
    courseTitle: string;
    mode: "issue" | "edit";
    existingCode?: string;
  } | null>(null);
  const [issueCertScore, setIssueCertScore] = useState("");
  const [issueCertReason, setIssueCertReason] = useState("");
  const [issuingCert, setIssuingCert] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [courseFeedback, setCourseFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !savingProfile && !removingAvatar && !isBusy) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, savingProfile, removingAvatar, isBusy]);

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFormSuccess("");

    const trimmedName = fullName.trim().replace(/\s+/g, " ");
    if (trimmedName.length < 2) {
      setFormError("Full name must be at least 2 characters.");
      return;
    }

    const trimmedPhone = phoneNumber.trim();
    const resolvedOccupation =
      occupationSelect === "Other"
        ? customOccupation.trim()
        : occupationSelect.trim();

    if (occupationSelect === "Other" && !resolvedOccupation) {
      setFormError("Please specify an occupation or choose another option.");
      return;
    }

    setSavingProfile(true);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}/profile`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: trimmedName,
            phone_country_code: trimmedPhone ? countryCode : null,
            phone_number: trimmedPhone || null,
            date_of_birth: dateOfBirth || null,
            gender: gender || null,
            occupation: resolvedOccupation || null,
            institute: institute.trim() || null,
          }),
        }
      );

      const payload = (await response.json()) as {
        error?: string;
        warning?: string;
      };
      if (!response.ok) {
        setFormError(payload.error || "Could not update student profile.");
        return;
      }

      const message =
        payload.warning || `Profile changes saved for ${trimmedName}.`;
      setFormSuccess(message);
      await onProfileSaved(message);
    } catch {
      setFormError("Could not reach the server to save changes.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleRemovePhoto() {
    if (!user.avatar_url) return;
    setFormError("");
    setFormSuccess("");
    setRemovingAvatar(true);

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}/profile`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar_url: null, remove_avatar: true }),
        }
      );

      const payload = (await response.json()) as {
        error?: string;
        warning?: string;
      };
      if (!response.ok) {
        setFormError(payload.error || "Could not remove profile photo.");
        return;
      }

      const message = payload.warning || "Student profile photo removed.";
      setFormSuccess(message);
      await onProfileSaved(message);
    } catch {
      setFormError("Could not reach the server to remove photo.");
    } finally {
      setRemovingAvatar(false);
    }
  }

  async function runCourseAction(
    courseId: string,
    action:
      | "enroll"
      | "unenroll"
      | "reset_course"
      | "complete_course"
      | "reset_evaluation"
  ) {
    setCourseFeedback(null);
    setConfirmCourseAction(null);
    setCourseBusyKey(`${courseId}:${action}`);

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}/courses`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ course_id: courseId, action }),
        }
      );

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setCourseFeedback({
          type: "error",
          message: payload.error || "Could not complete per-course action.",
        });
        return;
      }

      const msg = payload.message || "Course record updated.";
      setCourseFeedback({ type: "success", message: msg });
      await onProfileSaved(msg);
    } catch {
      setCourseFeedback({
        type: "error",
        message: "Could not reach the server to update course record.",
      });
    } finally {
      setCourseBusyKey(null);
    }
  }

  async function handleIssueCertificate() {
    if (!issueCertTarget) return;
    setCourseFeedback(null);

    const trimmedScore = issueCertScore.trim();
    let scorePayload: number | undefined;
    if (trimmedScore !== "") {
      const parsed = Number(trimmedScore);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
        setCourseFeedback({
          type: "error",
          message: "Final Score (%) must be a number between 0 and 100.",
        });
        return;
      }
      scorePayload = parsed;
    }

    setIssuingCert(true);
    try {
      const response = await fetch("/api/admin/certificates/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          course_id: issueCertTarget.courseId,
          score_percent: scorePayload,
          reason: issueCertReason.trim() || undefined,
        }),
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setCourseFeedback({
          type: "error",
          message: payload.error || "Could not save certificate details.",
        });
        return;
      }

      const msg =
        payload.message ||
        (issueCertTarget.mode === "edit"
          ? `Certificate score updated for ${issueCertTarget.courseTitle}.`
          : `Certificate issued for ${issueCertTarget.courseTitle}.`);
      setCourseFeedback({ type: "success", message: msg });
      setIssueCertTarget(null);
      setIssueCertScore("");
      setIssueCertReason("");
      await onProfileSaved(msg);
    } catch {
      setCourseFeedback({
        type: "error",
        message: "Could not reach the server to save certificate.",
      });
    } finally {
      setIssuingCert(false);
    }
  }

  return (
    <div
      className="w-full space-y-6"
      role="region"
      aria-labelledby="dossier-view-title"
    >
      {/* Top Full-Width Navigation & Student Identity Bar */}
      <header className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="h-1.5 w-full bg-[#1B3B8C]" />
        <div className="flex flex-col gap-5 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <button
              type="button"
              disabled={savingProfile || removingAvatar || isBusy}
              onClick={onClose}
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC] hover:text-[#1B3B8C] disabled:opacity-50 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to All Students</span>
            </button>

            <div className="hidden h-10 w-px bg-[#E2E8F0] sm:block" aria-hidden="true" />

            <div className="flex min-w-0 items-center gap-4">
              {user.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar_url}
                  alt={user.full_name || user.email}
                  className="h-14 w-14 shrink-0 rounded-full border border-[#CBD5E1] object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] font-serif text-lg font-semibold text-[#1B3B8C]">
                  {getInitials(user.full_name, user.email)}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="dossier-view-title"
                    className="font-serif text-2xl font-semibold text-[#0F172A]"
                  >
                    {user.full_name?.trim() || "Unnamed Student"}
                  </h2>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      user.role === "admin"
                        ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                        : "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569]"
                    }`}
                  >
                    {user.role}
                  </span>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      user.status === "active"
                        ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                        : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {user.status}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm text-[#475569]">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-x-6 gap-y-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6"
            suppressHydrationWarning
          >
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
                Joined
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#334155]">
                {formatDateTime(user.created_at)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
                Last Active
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#334155]">
                {formatDateTime(user.last_active_at)}
              </p>
            </div>
          </div>
        </div>
      </header>

      {!profileSchemaReady && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#92400E]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <span>
            Run{" "}
            <code className="rounded bg-[#FEF3C7] px-1 py-0.5 font-mono">
              supabase/migrations/018_profiles_avatars_and_standard_course_names.sql
            </code>{" "}
            to enable editing extended student profile fields and avatars.
          </span>
        </div>
      )}

      {/* Spacious 12-Column Full-Page Desktop Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column (5/12): Editable Student Profile + Account Controls */}
        <div className="min-w-0 space-y-6 xl:col-span-5">
          {/* Section 1: Editable Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                  Editable Student Profile
                </h3>
                <p className="text-xs text-[#64748B]">
                  All changes are recorded in the admin audit log.
                </p>
              </div>
              {user.avatar_url && (
                <button
                  type="button"
                  disabled={removingAvatar || savingProfile || !profileSchemaReady}
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#92400E] hover:border-[#B45309]/40 hover:bg-[#FFFBEB] disabled:opacity-50"
                >
                  {removingAvatar ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Remove Photo</span>
                </button>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#166534]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-edit-name"
                  className="block text-xs font-semibold text-[#0F172A] uppercase"
                >
                  Full Name
                </label>
                <input
                  id="admin-edit-name"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={savingProfile}
                  className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-edit-phone"
                  className="block text-xs font-semibold text-[#0F172A] uppercase"
                >
                  Phone Number
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <CountryCodeSelect
                    id="admin-edit-country-code"
                    value={countryCode}
                    onChange={setCountryCode}
                    disabled={savingProfile || !profileSchemaReady}
                  />
                  <input
                    id="admin-edit-phone"
                    type="tel"
                    maxLength={24}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    disabled={savingProfile || !profileSchemaReady}
                    placeholder="Local phone number"
                    className="h-[42px] min-w-0 flex-1 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-edit-dob"
                  className="block text-xs font-semibold text-[#0F172A] uppercase"
                >
                  Date of Birth
                </label>
                <input
                  id="admin-edit-dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  disabled={savingProfile || !profileSchemaReady}
                  max={new Date().toISOString().split("T")[0]}
                  suppressHydrationWarning
                  className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-edit-gender"
                  className="block text-xs font-semibold text-[#0F172A] uppercase"
                >
                  Gender
                </label>
                <select
                  id="admin-edit-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  disabled={savingProfile || !profileSchemaReady}
                  className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                >
                  <option value="">Not specified</option>
                  {GENDER_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-edit-occupation"
                  className="block text-xs font-semibold text-[#0F172A] uppercase"
                >
                  Occupation
                </label>
                <select
                  id="admin-edit-occupation"
                  value={occupationSelect}
                  onChange={(e) => setOccupationSelect(e.target.value)}
                  disabled={savingProfile || !profileSchemaReady}
                  className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                >
                  <option value="">Not specified</option>
                  {OCCUPATION_PRESETS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {occupationSelect === "Other" && (
                  <input
                    type="text"
                    maxLength={80}
                    value={customOccupation}
                    onChange={(e) => setCustomOccupation(e.target.value)}
                    disabled={savingProfile || !profileSchemaReady}
                    placeholder="Custom occupation"
                    aria-label="Custom occupation"
                    className="mt-2 h-[40px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-sm text-[#0F172A]"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-edit-institute"
                  className="block text-xs font-semibold text-[#0F172A] uppercase"
                >
                  Institute / Organization
                </label>
                <input
                  id="admin-edit-institute"
                  type="text"
                  maxLength={120}
                  value={institute}
                  onChange={(e) => setInstitute(e.target.value)}
                  disabled={savingProfile || !profileSchemaReady}
                  placeholder="School, university, or company"
                  className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
              <button
                type="submit"
                disabled={savingProfile || !profileSchemaReady}
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-55"
              >
                {savingProfile ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{savingProfile ? "Saving..." : "Save Profile Changes"}</span>
              </button>
            </div>
          </form>

          {/* Section 2: Account Controls */}
          <section className="space-y-4 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                Account Controls
              </h3>
              <p className="text-xs text-[#64748B]">
                Manage access, completion flags, progress resets, and permanent
                account removal.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {user.status === "active" ? (
                <button
                  type="button"
                  disabled={isBusy || isSelf}
                  onClick={() => void onAction("suspend")}
                  title={
                    isSelf
                      ? "You cannot suspend your own administrator account."
                      : "Suspend account"
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-xs font-medium text-[#92400E] hover:bg-[#FEF3C7] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Suspend Account</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onAction("activate")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2 text-xs font-medium text-[#15803D] hover:bg-[#DCFCE7] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Activate Account</span>
                </button>
              )}

              {user.course_completed_at ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onAction("revoke_completed")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-45"
                >
                  <span>Revoke Complete</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onAction("mark_completed")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#BFDBFE] bg-[#EFF4FC] px-3.5 py-2 text-xs font-medium text-[#1B3B8C] hover:bg-[#DBEAFE] disabled:opacity-45"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mark Complete</span>
                </button>
              )}

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRequestConfirm("reset_progress")}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-45"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Progress</span>
              </button>

              <button
                type="button"
                disabled={isBusy || isSelf}
                onClick={() => onRequestConfirm("delete_user")}
                title={
                  isSelf
                    ? "You cannot delete your own administrator account."
                    : "Delete account permanently"
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete Account</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column (7/12): Learning, Weighted Gradebook & Certificate Dossier */}
        <div className="min-w-0 xl:col-span-7">
          <section className="space-y-5 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
            <div className="border-b border-[#E2E8F0] pb-3.5">
              <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                Learning, Weighted Gradebook &amp; Certificate Dossier
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                {user.modules_completed} modules completed &middot;{" "}
                {user.labs_passed} labs solved &middot; {user.exams_passed}{" "}
                exams passed &middot; Avg lab score {user.average_score}%
              </p>
            </div>

            {/* Per-Course Progress Bars & Controls */}
            {courseFeedback && (
              <div
                role={courseFeedback.type === "error" ? "alert" : "status"}
                className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                  courseFeedback.type === "success"
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                    : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                }`}
              >
                {courseFeedback.type === "success" ? (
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
                <span>{courseFeedback.message}</span>
              </div>
            )}

            {confirmCourseAction && (
              <div
                role="alertdialog"
                aria-label="Confirm destructive course action"
                className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]"
              >
                <p className="font-semibold">
                  {confirmCourseAction.action === "reset_course"
                    ? `Reset all progress, labs, exams, and evaluation for ${confirmCourseAction.courseTitle}?`
                    : `Clear the Course Evaluation for ${confirmCourseAction.courseTitle}?`}
                </p>
                <p className="mt-1">
                  {confirmCourseAction.action === "reset_course"
                    ? "Other courses for this student will remain untouched."
                    : "The student will be required to submit a new evaluation before taking the Course Final Exam."}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void runCourseAction(
                        confirmCourseAction.courseId,
                        confirmCourseAction.action
                      )
                    }
                    className="rounded bg-[#B45309] px-3 py-1.5 font-semibold text-[#FFFFFF] hover:bg-[#92400E]"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmCourseAction(null)}
                    className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {issueCertTarget && (
              <div
                role="dialog"
                aria-label={
                  issueCertTarget.mode === "edit"
                    ? "Edit certificate score"
                    : "Issue certificate manually"
                }
                className="rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-xs text-[#0F172A]"
              >
                <p className="font-semibold text-[#1B3B8C]">
                  {issueCertTarget.mode === "edit"
                    ? `Edit Verification Score — ${issueCertTarget.existingCode ?? issueCertTarget.courseTitle}`
                    : `Issue Certificate for ${issueCertTarget.courseTitle}`}
                </p>
                <p className="mt-1 text-[#475569]">
                  {issueCertTarget.mode === "edit"
                    ? "Updates the score and optional note shown on the public verification portal without changing the certificate ID. Marks never appear on the certificate face itself."
                    : "Issues a publicly verifiable certificate even if the student has not sat for any exam. The recorded score appears only on the public verification portal."}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="admin-cert-score"
                      className="block text-[10px] font-semibold tracking-wider text-[#334155] uppercase"
                    >
                      Final Score (%)
                    </label>
                    <input
                      id="admin-cert-score"
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={issueCertScore}
                      onChange={(e) => setIssueCertScore(e.target.value)}
                      disabled={issuingCert}
                      placeholder="e.g. 85"
                      className="mt-1 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="admin-cert-reason"
                      className="block text-[10px] font-semibold tracking-wider text-[#334155] uppercase"
                    >
                      Issuance Reason / Note (Optional)
                    </label>
                    <input
                      id="admin-cert-reason"
                      type="text"
                      maxLength={500}
                      value={issueCertReason}
                      onChange={(e) => setIssueCertReason(e.target.value)}
                      disabled={issuingCert}
                      placeholder="Defaults to Issued directly by OrionCampus Administration"
                      className="mt-1 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={issuingCert}
                    onClick={() => void handleIssueCertificate()}
                    className="inline-flex items-center gap-1.5 rounded bg-[#1B3B8C] px-3.5 py-1.5 font-semibold text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
                  >
                    {issuingCert && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>
                      {issuingCert
                        ? "Saving..."
                        : issueCertTarget.mode === "edit"
                          ? "Save Score Update"
                          : "Confirm & Issue"}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={issuingCert}
                    onClick={() => {
                      setIssueCertTarget(null);
                      setIssueCertScore("");
                      setIssueCertReason("");
                    }}
                    className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {user.course_progress.map((cp) => {
                const pct =
                  cp.modules_total > 0
                    ? Math.round((cp.modules_completed / cp.modules_total) * 100)
                    : 0;
                const isEnrolled =
                  cp.enrollment_status === "enrolled" ||
                  cp.enrollment_status === "completed";
                const rowBusy = Boolean(
                  courseBusyKey && courseBusyKey.startsWith(`${cp.course_id}:`)
                );

                return (
                  <div
                    key={cp.course_slug}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 sm:p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {cp.course_title}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-semibold text-[#1B3B8C] tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase whitespace-nowrap ${
                            cp.enrollment_status === "completed"
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : cp.enrollment_status === "enrolled"
                                ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                                : "border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B]"
                          }`}
                        >
                          {cp.enrollment_status === "completed"
                            ? "Completed"
                            : cp.enrollment_status === "enrolled"
                              ? "Enrolled"
                              : "Not Enrolled"}
                        </span>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                            cp.evaluation_completed
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                          }`}
                        >
                          Eval:{" "}
                          {cp.evaluation_completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <p className="mt-2.5 text-xs text-[#475569] tabular-nums">
                      Modules: {cp.modules_completed} / {cp.modules_total}{" "}
                      &middot; Labs: {cp.labs_passed} / {cp.labs_total} &middot;
                      Exams Passed: {cp.exams_passed}
                    </p>

                    <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                        <span className="font-semibold text-[#0F172A]">
                          Weighted Grade
                        </span>
                        <span
                          className={
                            cp.weighted_passed
                              ? "font-mono text-sm font-semibold text-[#15803D]"
                              : "font-mono text-sm font-semibold text-[#1B3B8C]"
                          }
                        >
                          {cp.weighted_total_score.toFixed(1)}% / 100%
                        </span>
                      </div>

                      {cp.grading_model === "physics_four_tier" ? (
                        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Sub-Modules</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {(cp.weighted_sub_module_score ?? 0).toFixed(1)}% / 15%
                            </p>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Quizzes</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {(cp.weighted_quiz_score ?? 0).toFixed(1)}% / 20%
                            </p>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Phases</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {(cp.weighted_phase_score ?? 0).toFixed(1)}% / 30%
                            </p>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Final</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {cp.weighted_final_score.toFixed(1)}% / 35%
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Modules</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {cp.weighted_module_score.toFixed(1)}% / 45%
                            </p>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Labs</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {cp.weighted_lab_score.toFixed(1)}% / 20%
                            </p>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-2 text-[11px] tabular-nums">
                            <p className="text-[#64748B]">Final</p>
                            <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                              {cp.weighted_final_score.toFixed(1)}% / 35%
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-xs">
                        {cp.certificate_code ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/verify/${encodeURIComponent(cp.certificate_code)}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                            >
                              <Award className="h-3 w-3" aria-hidden="true" />
                              <span>{cp.certificate_code}</span>
                              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                            </Link>
                            {cp.certificate_score_percent !== null && (
                              <span className="font-mono text-[10px] font-semibold text-[#0F172A] tabular-nums">
                                {cp.certificate_score_percent}%
                              </span>
                            )}
                            {cp.certificate_issued_by_admin && (
                              <span className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#B45309] uppercase">
                                Admin Issued
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#64748B]">
                            Certificate: Not issued
                          </span>
                        )}

                        {cp.certificate_code ? (
                          <button
                            type="button"
                            disabled={rowBusy || isBusy || issuingCert}
                            onClick={() => {
                              setIssueCertTarget({
                                courseId: cp.course_id,
                                courseTitle: cp.course_title,
                                mode: "edit",
                                existingCode: cp.certificate_code ?? undefined,
                              });
                              setIssueCertScore(
                                cp.certificate_score_percent !== null
                                  ? String(cp.certificate_score_percent)
                                  : cp.weighted_total_score > 0
                                    ? String(cp.weighted_total_score)
                                    : ""
                              );
                              setIssueCertReason(
                                cp.certificate_admin_reason ?? ""
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#1B3B8C] hover:border-[#1B3B8C]/50 hover:bg-[#EFF4FC] disabled:opacity-50"
                          >
                            <span>Edit Score</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={rowBusy || isBusy || issuingCert}
                            onClick={() => {
                              setIssueCertTarget({
                                courseId: cp.course_id,
                                courseTitle: cp.course_title,
                                mode: "issue",
                              });
                              setIssueCertScore(
                                cp.weighted_total_score > 0
                                  ? String(cp.weighted_total_score)
                                  : ""
                              );
                              setIssueCertReason("");
                            }}
                            className="inline-flex items-center gap-1 rounded border border-[#1B3B8C]/40 bg-[#EFF4FC] px-2.5 py-1 text-[11px] font-semibold text-[#1B3B8C] hover:border-[#1B3B8C] hover:bg-[#DBEAFE] disabled:opacity-50"
                          >
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>Issue Certificate</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                      {isEnrolled ? (
                        <button
                          type="button"
                          disabled={rowBusy || isBusy}
                          onClick={() =>
                            void runCourseAction(cp.course_id, "unenroll")
                          }
                          className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-50"
                        >
                          Unenroll
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={rowBusy || isBusy}
                          onClick={() =>
                            void runCourseAction(cp.course_id, "enroll")
                          }
                          className="rounded border border-[#BFDBFE] bg-[#EFF4FC] px-2.5 py-1 text-[11px] font-semibold text-[#1B3B8C] hover:bg-[#DBEAFE] disabled:opacity-50"
                        >
                          Enroll
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={rowBusy || isBusy}
                        onClick={() =>
                          void runCourseAction(cp.course_id, "complete_course")
                        }
                        className="rounded border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-medium text-[#15803D] hover:bg-[#DCFCE7] disabled:opacity-50"
                      >
                        Mark Complete
                      </button>

                      <button
                        type="button"
                        disabled={rowBusy || isBusy}
                        onClick={() =>
                          setConfirmCourseAction({
                            courseId: cp.course_id,
                            courseTitle: cp.course_title,
                            action: "reset_course",
                          })
                        }
                        className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-medium text-[#92400E] hover:bg-[#FEF3C7] disabled:opacity-50"
                      >
                        Reset Course
                      </button>

                      {cp.evaluation_completed && (
                        <button
                          type="button"
                          disabled={rowBusy || isBusy}
                          onClick={() =>
                            setConfirmCourseAction({
                              courseId: cp.course_id,
                              courseTitle: cp.course_title,
                              action: "reset_evaluation",
                            })
                          }
                          className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50"
                        >
                          Reset Evaluation
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Exam Attempts & Verifiable Certificates */}
            <div className="pt-2">
              <p className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
                Exam Attempts &amp; Certificates ({examAttempts.length})
              </p>
              {examAttempts.length === 0 ? (
                <p className="mt-2 text-xs text-[#64748B]">
                  This student has not attempted any exams yet.
                </p>
              ) : (
                <ul className="mt-2.5 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
                  {examAttempts.map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0F172A]">
                          {attempt.course_title}
                        </p>
                        <p
                          className="text-[11px] text-[#64748B]"
                          suppressHydrationWarning
                        >
                          {attempt.exam_slug || "Final Exam"} &middot;{" "}
                          {formatDateTime(attempt.completed_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                            attempt.passed
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                          }`}
                        >
                          {attempt.score_percent}%{" "}
                          {attempt.passed ? "Pass" : "Fail"}
                        </span>
                        {attempt.certificate_code && (
                          <Link
                            href={`/verify/${encodeURIComponent(attempt.certificate_code)}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1B3B8C] hover:bg-[#DBEAFE]"
                          >
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>{attempt.certificate_code}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
