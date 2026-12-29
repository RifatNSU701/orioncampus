import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { CertificateView } from "@/components/exam/CertificateView";

export const metadata: Metadata = {
  title: "Certificate of Mastery",
  description:
    "View, verify, and print your OrionCampus Networking Mastery certificate.",
};

function CertificateLoading() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-sm text-[#475569]">
        Loading your certificate...
      </div>
    </section>
  );
}

async function CertificateContent() {
  if (!isSupabaseConfigured()) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-8 text-center text-sm text-[#92400E]">
          Certificate loading is unavailable because Supabase is not configured.
        </div>
      </section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC]">
            <Award className="h-6 w-6 text-[#1B3B8C]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#0F172A]">
            Sign in to view your certificate
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Certificates are issued directly to signed-in learners who pass the
            final exam with 75% or higher.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/auth/login?next=/certificate"
              className="rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              Sign In
            </Link>
            <Link
              href="/exam"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Final Exam Details
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const [attemptRes, profileRes] = await Promise.all([
    supabase
      .from("exam_attempts")
      .select("certificate_code, score_percent, completed_at, course_slug")
      .eq("user_id", user.id)
      .eq("passed", true)
      .not("certificate_code", "is", null)
      .order("score_percent", { ascending: false })
      .order("completed_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const attempt = attemptRes.data;

  if (attemptRes.error || !attempt || !attempt.certificate_code) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC]">
            <Award className="h-6 w-6 text-[#1B3B8C]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#0F172A]">
            No certificate earned yet
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Pass the 30-question Networking Mastery Final Exam with a score of
            75% or higher to unlock your printable, publicly verifiable
            OrionCampus certificate.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/exam"
              className="rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              Take Final Exam
            </Link>
            <Link
              href="/course"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Review Course
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const studentName =
    profileRes.data?.full_name?.trim() || "OrionCampus Graduate";

  return (
    <CertificateView
      studentName={studentName}
      courseTitle="Complete Networking Mastery: Zero to Advanced"
      scorePercent={attempt.score_percent}
      issuedAt={attempt.completed_at}
      certificateCode={attempt.certificate_code}
    />
  );
}

export default function CertificatePage() {
  return (
    <Suspense fallback={<CertificateLoading />}>
      <CertificateContent />
    </Suspense>
  );
}
