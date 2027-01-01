import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { IsolatedExamRunner } from "@/components/IsolatedExamRunner";

export const metadata: Metadata = {
  title: "Proctored Assessment Session",
  description: "Isolated proctored assessment portal on OrionCampus.",
};

function SessionLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF9F6] p-6">
      <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-8 text-center">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Proctored Session
        </p>
        <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A]">
          Verifying session access...
        </p>
      </div>
    </div>
  );
}

async function ExamSessionContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    redirect(`/auth/login?next=${encodeURIComponent(`/exam/session/${id}`)}`);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(`/exam/session/${id}`)}`);
  }

  const { data: sessionRow, error } = await supabase
    .from("assessment_sessions")
    .select("id, user_id")
    .eq("id", id)
    .maybeSingle();

  if (error || !sessionRow || sessionRow.user_id !== user.id) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF9F6] p-6">
        <div className="w-full max-w-md rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-7 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#B45309]" />
          <h1 className="mt-3 font-serif text-2xl font-semibold text-[#0F172A]">
            Session unavailable
          </h1>
          <p className="mt-2 text-sm text-[#92400E]">
            This assessment session was not found or belongs to another account.
          </p>
          <Link
            href="/exam"
            className="mt-5 inline-flex items-center justify-center rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
          >
            Return to Exam Center
          </Link>
        </div>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const studentName =
    profile?.full_name?.trim() ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "") ||
    user.email?.split("@")[0] ||
    "Student";
  const studentEmail = user.email ?? profile?.email ?? "";

  return (
    <IsolatedExamRunner
      sessionId={id}
      studentName={studentName}
      studentEmail={studentEmail}
    />
  );
}

export default function ExamSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<SessionLoading />}>
      <ExamSessionContent params={params} />
    </Suspense>
  );
}
