import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { fetchAdminDashboardData } from "@/lib/admin-data";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Owner-only OrionCampus user and activity administration.",
};

function AdminLoadingState() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Owner Console
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Verifying administrator access...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Please wait while we load the OrionCampus Admin Console.
        </p>
      </div>
    </section>
  );
}

async function AdminPortalContent() {
  const auth = await requireAdmin();

  if (!auth.ok) {
    if (auth.status === 401) {
      redirect("/admin/login");
    }

    if (auth.status === 500) {
      return (
        <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#0F172A]">
                  Could not verify administrator access
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#92400E]">
                  {auth.error}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/admin/login"
                    className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                  >
                    <span>Go to Admin Sign In</span>
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back to Home</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="mx-auto flex w-full max-w-3xl items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#FDE68A] bg-[#FFFBEB]">
            <ShieldAlert
              className="h-6 w-6 text-[#B45309]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-[#B45309] uppercase">
            403 &middot; Restricted Area
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
            Access Denied
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#475569]">
            Access denied: This portal is restricted to the OrionCampus
            administrator.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  let initialData;
  let loadError = "";

  try {
    initialData = await fetchAdminDashboardData();
  } catch (err) {
    loadError =
      err instanceof Error
        ? err.message
        : "Could not load records from Supabase.";
  }

  if (loadError || !initialData) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Could not load admin data
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#92400E]">
                {loadError ||
                  "Make sure the database migration has been applied and the Supabase service role key is set."}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <AdminDashboardClient
      initialData={initialData}
      currentAdmin={{
        id: auth.admin.id,
        email: auth.admin.email,
        full_name: auth.admin.full_name,
      }}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingState />}>
      <AdminPortalContent />
    </Suspense>
  );
}
