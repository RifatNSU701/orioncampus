import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  ProfileEditorClient,
  type StudentProfileData,
} from "@/components/ProfileEditorClient";

export const metadata: Metadata = {
  title: "Student Profile",
  description:
    "Manage your OrionCampus profile photo, contact details, occupation, and organization.",
};

function ProfileLoadingState() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Account Settings
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading your profile...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Fetching your saved personal details and profile photo.
        </p>
      </div>
    </section>
  );
}

async function ProfileContent() {
  if (!isSupabaseConfigured()) {
    redirect("/auth/login?next=/profile");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/profile");
  }

  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  let schemaReady = true;
  let profileData: StudentProfileData = {
    id: user.id,
    full_name: metadataName || user.email?.split("@")[0] || "Student",
    email: user.email ?? "",
    phone_country_code: null,
    phone_number: null,
    date_of_birth: null,
    gender: null,
    occupation: null,
    institute: null,
    avatar_url: null,
    created_at: null,
    updated_at: null,
  };

  const primaryRes = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, phone_country_code, phone_number, date_of_birth, gender, occupation, institute, avatar_url, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (!primaryRes.error && primaryRes.data) {
    profileData = {
      id: primaryRes.data.id,
      full_name:
        primaryRes.data.full_name?.trim() ||
        metadataName ||
        user.email?.split("@")[0] ||
        "Student",
      email: user.email ?? primaryRes.data.email ?? "",
      phone_country_code: primaryRes.data.phone_country_code ?? null,
      phone_number: primaryRes.data.phone_number ?? null,
      date_of_birth: primaryRes.data.date_of_birth ?? null,
      gender: primaryRes.data.gender ?? null,
      occupation: primaryRes.data.occupation ?? null,
      institute: primaryRes.data.institute ?? null,
      avatar_url: primaryRes.data.avatar_url ?? null,
      created_at: primaryRes.data.created_at ?? null,
      updated_at: primaryRes.data.updated_at ?? null,
    };
  } else if (primaryRes.error) {
    schemaReady = false;
    const fallbackRes = await supabase
      .from("profiles")
      .select("id, full_name, email, created_at")
      .eq("id", user.id)
      .maybeSingle();
    if (fallbackRes.data) {
      profileData = {
        ...profileData,
        full_name:
          fallbackRes.data.full_name?.trim() ||
          metadataName ||
          user.email?.split("@")[0] ||
          "Student",
        email: user.email ?? fallbackRes.data.email ?? "",
        created_at: fallbackRes.data.created_at ?? null,
      };
    }
  }

  return (
    <ProfileEditorClient
      initialProfile={profileData}
      schemaReady={schemaReady}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoadingState />}>
      <ProfileContent />
    </Suspense>
  );
}
