import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import { getStandardCourseTitle } from "@/lib/course-constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { CertificateView } from "@/components/exam/CertificateView";

export const metadata: Metadata = {
  title: "Certificate of Mastery",
  description:
    "View, verify, and print your official OrionCampus Course Mastery certificates.",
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

async function CertificateContent({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const resolvedSearch = await searchParams;
  const requestedCourseSlug = resolvedSearch.course?.trim().toLowerCase() ?? "";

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
            Certificates are issued directly to signed-in learners who pass a
            Course Final Exam.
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
              Open Exam Center
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const [attemptsRes, certsRes, coursesRes, profileRes] = await Promise.all([
    supabase
      .from("exam_attempts")
      .select("certificate_code, score_percent, completed_at, course_slug")
      .eq("user_id", user.id)
      .eq("passed", true)
      .not("certificate_code", "is", null)
      .order("score_percent", { ascending: false })
      .order("completed_at", { ascending: false }),
    supabase
      .from("certificates")
      .select(
        "certificate_code, course_slug, score_percent, final_weighted_score, issued_at"
      )
      .eq("user_id", user.id)
      .order("issued_at", { ascending: false }),
    supabase.from("courses").select("slug, title"),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);

  const titleBySlug = new Map(
    (coursesRes.data ?? []).map((c) => [
      c.slug,
      getStandardCourseTitle(c.slug, c.title),
    ])
  );

  // Deduplicate to highest-scoring earned or admin-issued certificate per course.
  const bestByCourse = new Map<
    string,
    {
      courseSlug: string;
      courseTitle: string;
      scorePercent: number;
      issuedAt: string;
      certificateCode: string;
    }
  >();

  if (!certsRes.error && certsRes.data) {
    for (const row of certsRes.data) {
      if (!row.certificate_code) continue;
      if (!bestByCourse.has(row.course_slug)) {
        const rawScore =
          row.final_weighted_score ?? row.score_percent ?? 0;
        bestByCourse.set(row.course_slug, {
          courseSlug: row.course_slug,
          courseTitle:
            titleBySlug.get(row.course_slug) ??
            "OrionCampus Flagship Course",
          scorePercent: Number(rawScore) || 0,
          issuedAt: row.issued_at,
          certificateCode: row.certificate_code,
        });
      }
    }
  }

  for (const row of attemptsRes.data ?? []) {
    if (!row.certificate_code) continue;
    if (!bestByCourse.has(row.course_slug)) {
      bestByCourse.set(row.course_slug, {
        courseSlug: row.course_slug,
        courseTitle:
          titleBySlug.get(row.course_slug) ??
          "OrionCampus Flagship Course",
        scorePercent: row.score_percent,
        issuedAt: row.completed_at,
        certificateCode: row.certificate_code,
      });
    }
  }

  const earnedCertificates = Array.from(bestByCourse.values());

  if ((attemptsRes.error && certsRes.error) || earnedCertificates.length === 0) {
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
            Unlock and pass a Course Final Exam (Computer Networking,
            Cybersecurity, or Information System Analysis and Design) to earn a
            printable, publicly verifiable OrionCampus certificate.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/exam"
              className="rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              Open Exam Center
            </Link>
            <Link
              href="/courses"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const selected =
    earnedCertificates.find((c) => c.courseSlug === requestedCourseSlug) ??
    earnedCertificates[0];

  const studentName =
    profileRes.data?.full_name?.trim() || "OrionCampus Graduate";

  return (
    <div>
      {earnedCertificates.length > 1 && (
        <div className="no-print mx-auto mt-6 flex w-full max-w-5xl flex-wrap items-center gap-2 px-4 sm:px-6 lg:px-8">
          <span className="mr-1 text-xs font-semibold tracking-wider text-[#64748B] uppercase">
            Your Credentials:
          </span>
          {earnedCertificates.map((cert) => (
            <Link
              key={cert.courseSlug}
              href={`/certificate?course=${encodeURIComponent(cert.courseSlug)}`}
              className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                cert.courseSlug === selected.courseSlug
                  ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40"
              }`}
            >
              {cert.courseTitle}
            </Link>
          ))}
        </div>
      )}

      <CertificateView
        studentName={studentName}
        courseTitle={selected.courseTitle}
        scorePercent={selected.scorePercent}
        issuedAt={selected.issuedAt}
        certificateCode={selected.certificateCode}
      />
    </div>
  );
}

export default function CertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return (
    <Suspense fallback={<CertificateLoading />}>
      <CertificateContent searchParams={searchParams} />
    </Suspense>
  );
}
