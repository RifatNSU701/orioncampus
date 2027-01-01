"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
} from "lucide-react";
import { DEFAULT_COUNTRY_CODE } from "@/lib/country-codes";
import { AvatarCropper } from "@/components/AvatarCropper";
import { CountryCodeSelect } from "@/components/CountryCodeSelect";

export interface StudentProfileData {
  id: string;
  full_name: string;
  email: string;
  phone_country_code: string | null;
  phone_number: string | null;
  date_of_birth: string | null;
  gender: string | null;
  occupation: string | null;
  institute: string | null;
  avatar_url: string | null;
  created_at: string | null;
  updated_at: string | null;
}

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
  if (!clean) {
    return { selectValue: "", customValue: "" };
  }
  const presetMatch = OCCUPATION_PRESETS.find(
    (item) => item !== "Other" && item.toLowerCase() === clean.toLowerCase()
  );
  if (presetMatch) {
    return { selectValue: presetMatch, customValue: "" };
  }
  return { selectValue: "Other", customValue: clean };
}

function formatDateLabel(iso: string | null): string {
  if (!iso) return "Not saved yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not saved yet";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

interface ProfileEditorClientProps {
  initialProfile: StudentProfileData;
  schemaReady: boolean;
}

export function ProfileEditorClient({
  initialProfile,
  schemaReady,
}: ProfileEditorClientProps) {
  const router = useRouter();
  const initialOcc = resolveInitialOccupation(initialProfile.occupation);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile.avatar_url
  );
  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [countryCode, setCountryCode] = useState(
    initialProfile.phone_country_code || DEFAULT_COUNTRY_CODE
  );
  const [phoneNumber, setPhoneNumber] = useState(
    initialProfile.phone_number ?? ""
  );
  const [dateOfBirth, setDateOfBirth] = useState(
    initialProfile.date_of_birth ?? ""
  );
  const [gender, setGender] = useState(initialProfile.gender ?? "");
  const [occupationSelect, setOccupationSelect] = useState(
    initialOcc.selectValue
  );
  const [customOccupation, setCustomOccupation] = useState(
    initialOcc.customValue
  );
  const [institute, setInstitute] = useState(initialProfile.institute ?? "");
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialProfile.updated_at
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSavedMessage("");

    const trimmedName = fullName.trim().replace(/\s+/g, " ");
    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    const trimmedPhone = phoneNumber.trim();
    const resolvedOccupation =
      occupationSelect === "Other"
        ? customOccupation.trim()
        : occupationSelect.trim();

    if (occupationSelect === "Other" && !resolvedOccupation) {
      setError("Please specify your occupation or pick another option.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/profile", {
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
      });

      const data = (await response.json()) as {
        error?: string;
        profile?: StudentProfileData;
      };

      if (!response.ok || !data.profile) {
        setError(data.error || "Could not save your profile changes.");
        return;
      }

      setFullName(data.profile.full_name);
      setPhoneNumber(data.profile.phone_number ?? "");
      if (data.profile.phone_country_code) {
        setCountryCode(data.profile.phone_country_code);
      }
      setDateOfBirth(data.profile.date_of_birth ?? "");
      setGender(data.profile.gender ?? "");
      setInstitute(data.profile.institute ?? "");
      setUpdatedAt(data.profile.updated_at);
      setSavedMessage("Your profile has been saved.");

      window.dispatchEvent(
        new CustomEvent("orioncampus:profile-updated", {
          detail: {
            fullName: data.profile.full_name,
            avatarUrl,
          },
        })
      );
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Student Profile
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
            Update your photo, contact details, and background so your dashboard
            and official certificates display accurately.
          </p>
        </div>

        <p
          className="shrink-0 text-xs text-[#64748B]"
          suppressHydrationWarning
        >
          Last updated: {formatDateLabel(updatedAt)}
        </p>
      </header>

      {!schemaReady && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
        >
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Database update required</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Run{" "}
              <code className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[11px]">
                supabase/migrations/018_profiles_avatars_and_standard_course_names.sql
              </code>{" "}
              in Supabase to enable profile photos and extended profile fields.
            </p>
          </div>
        </div>
      )}

      {/* Photo Studio Card */}
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8">
        <AvatarCropper
          userId={initialProfile.id}
          fullName={fullName}
          currentAvatarUrl={avatarUrl}
          onAvatarChange={(nextUrl) => {
            setAvatarUrl(nextUrl);
          }}
          disabled={!schemaReady}
        />
      </section>

      {/* Personal Details Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
            Personal Information
          </h2>
          <p className="mt-1 text-xs text-[#475569]">
            Account role and standing are managed by administrators and cannot
            be edited here.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm text-[#92400E]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {savedMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 text-sm text-[#166534]"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              {savedMessage}
            </span>
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-[#15803D] underline underline-offset-2 hover:text-[#166534]"
            >
              View Dashboard
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-full-name"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Full Name
            </label>
            <input
              id="profile-full-name"
              type="text"
              required
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={saving}
              placeholder="Your full name as it should appear on certificates"
              className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>

          {/* Read-only Email */}
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-email"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="profile-email"
                type="email"
                readOnly
                disabled
                value={initialProfile.email}
                className="w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] py-2.5 pr-28 pl-10 text-sm text-[#475569]"
              />
              <span className="pointer-events-none absolute top-1/2 right-3 inline-flex -translate-y-1/2 items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                <ShieldCheck
                  className="h-3 w-3 text-[#15803D]"
                  aria-hidden="true"
                />
                Read-only
              </span>
            </div>
          </div>

          {/* Phone Number with Searchable All-Countries Dial Code Selector */}
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-phone-number"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Phone Number
            </label>
            <div className="mt-1.5 flex items-center gap-2.5">
              <CountryCodeSelect
                id="profile-country-code"
                value={countryCode}
                onChange={setCountryCode}
                disabled={saving || !schemaReady}
              />
              <input
                id="profile-phone-number"
                type="tel"
                maxLength={24}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={saving || !schemaReady}
                placeholder="e.g., 1712-345678"
                className="h-[42px] min-w-0 flex-1 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#64748B]">
              Search by country name, ISO code, or dial code (for example:
              Bangladesh or +880).
            </p>
          </div>

          {/* Date of Birth */}
          <div>
            <label
              htmlFor="profile-dob"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Date of Birth
            </label>
            <input
              id="profile-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              disabled={saving || !schemaReady}
              max={new Date().toISOString().split("T")[0]}
              suppressHydrationWarning
              className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>

          {/* Gender */}
          <div>
            <label
              htmlFor="profile-gender"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Gender
            </label>
            <select
              id="profile-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              disabled={saving || !schemaReady}
              className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
            >
              <option value="">Select gender</option>
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Occupation */}
          <div>
            <label
              htmlFor="profile-occupation"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Occupation
            </label>
            <select
              id="profile-occupation"
              value={occupationSelect}
              onChange={(e) => setOccupationSelect(e.target.value)}
              disabled={saving || !schemaReady}
              className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
            >
              <option value="">Select occupation</option>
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
                disabled={saving || !schemaReady}
                placeholder="Enter your role or occupation"
                aria-label="Custom occupation"
                className="mt-2.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
              />
            )}
          </div>

          {/* Institute / Organization */}
          <div>
            <label
              htmlFor="profile-institute"
              className="block text-xs font-semibold tracking-wide text-[#0F172A] uppercase"
            >
              Institute / Organization
            </label>
            <input
              id="profile-institute"
              type="text"
              maxLength={120}
              value={institute}
              onChange={(e) => setInstitute(e.target.value)}
              disabled={saving || !schemaReady}
              placeholder="School, university, or company name"
              className="mt-1.5 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>
        </div>

        <div className="flex flex-col items-stretch justify-between gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || !schemaReady}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{saving ? "Saving..." : "Save Profile"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
