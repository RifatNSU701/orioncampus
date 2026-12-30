import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FlaskConical,
  Library,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  CYBERSECURITY_COURSE_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-data";

export const metadata: Metadata = {
  title: "Student Dashboard",
  description:
    "Your personal OrionCampus Networking progress, lab activity, recent topics, exam standing, and interview prep.",
};

interface PhaseStats {
  phaseTitle: string;
  lessonsDone: number;
  lessonsTotal: number;
  labsPassed: number;
  labsTotal: number;
}

interface RecentTopicRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  lastReadAt: string;
}

interface RecentLabActivity {
  labId: string;
  slug: string;
  title: string;
  moduleNumber: number;
  passed: boolean;
  score: number;
  lastAttemptedAt: string;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "Recently";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function DashboardLoading() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Student Command Center
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading your dashboard...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Gathering your completed lessons, lab scores, reading history, and
          exam credential status.
        </p>
      </div>
    </section>
  );
}

async function DashboardContent() {
  if (!isSupabaseConfigured()) {
    redirect("/auth/login?next=/dashboard");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/dashboard");
  }

  const [
    profileRes,
    coursesRes,
    modulesRes,
    lessonsRes,
    progressRes,
    labsRes,
    labAttemptsRes,
    topicReadsRes,
    examAttemptsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email, course_completed_at, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("courses")
      .select("id, slug, title")
      .eq("is_published", true),
    supabase
      .from("modules")
      .select("id, course_id, phase_title, module_number, title")
      .order("module_number", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, module_id, slug, title, order_index")
      .order("order_index", { ascending: true }),
    supabase
      .from("user_lesson_progress")
      .select("lesson_id, completed_at")
      .eq("user_id", user.id),
    supabase
      .from("labs_public")
      .select("id, module_id, slug, title, lab_type"),
    supabase
      .from("user_lab_attempts")
      .select("lab_id, passed, score, attempts_count, last_attempted_at")
      .eq("user_id", user.id)
      .order("last_attempted_at", { ascending: false }),
    supabase
      .from("topic_reads")
      .select("last_read_at, topics(id, slug, title, summary)")
      .eq("user_id", user.id)
      .order("last_read_at", { ascending: false })
      .limit(5),
    supabase
      .from("exam_attempts")
      .select("id, score_percent, passed, certificate_code, completed_at")
      .eq("user_id", user.id)
      .order("score_percent", { ascending: false })
      .order("completed_at", { ascending: false }),
  ]);

  const displayName =
    profileRes.data?.full_name?.trim() ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "") ||
    profileRes.data?.email?.split("@")[0] ||
    user.email?.split("@")[0] ||
    "Student";

  const publishedCourses = coursesRes.data ?? [];
  const networkingCourse = publishedCourses.find(
    (c) => c.slug === NETWORKING_COURSE_SLUG
  );
  const cyberCourse = publishedCourses.find(
    (c) => c.slug === CYBERSECURITY_COURSE_SLUG
  );

  const allModules = modulesRes.data ?? [];
  const modules = networkingCourse
    ? allModules.filter((m) => m.course_id === networkingCourse.id)
    : allModules;
  const cyberModuleIds = new Set(
    cyberCourse
      ? allModules
          .filter((m) => m.course_id === cyberCourse.id)
          .map((m) => m.id)
      : []
  );

  const lessons = lessonsRes.data ?? [];
  const labs = labsRes.data ?? [];
  const completedLessonSet = new Set(
    (progressRes.data ?? []).map((r) => r.lesson_id)
  );
  const cyberLessons = lessons.filter((l) => cyberModuleIds.has(l.module_id));
  const cyberCompletedCount = cyberLessons.filter((l) =>
    completedLessonSet.has(l.id)
  ).length;
  const passedLabSet = new Set(
    (labAttemptsRes.data ?? []).filter((r) => r.passed).map((r) => r.lab_id)
  );

  const moduleMap = new Map(modules.map((m) => [m.id, m]));
  const labMap = new Map(labs.map((l) => [l.id, l]));

  const lessonsByModule = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const list = lessonsByModule.get(lesson.module_id) ?? [];
    list.push(lesson);
    lessonsByModule.set(lesson.module_id, list);
  }

  const orderedLessons: Array<{
    id: string;
    slug: string;
    title: string;
    moduleNumber: number;
  }> = [];
  const phaseOrder: string[] = [];
  const phaseStatsMap = new Map<string, PhaseStats>();

  for (const mod of modules) {
    if (!phaseStatsMap.has(mod.phase_title)) {
      phaseOrder.push(mod.phase_title);
      phaseStatsMap.set(mod.phase_title, {
        phaseTitle: mod.phase_title,
        lessonsDone: 0,
        lessonsTotal: 0,
        labsPassed: 0,
        labsTotal: 0,
      });
    }
    const phase = phaseStatsMap.get(mod.phase_title)!;
    const modLessons = lessonsByModule.get(mod.id) ?? [];
    for (const lesson of modLessons) {
      orderedLessons.push({
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        moduleNumber: mod.module_number,
      });
      phase.lessonsTotal += 1;
      if (completedLessonSet.has(lesson.id)) {
        phase.lessonsDone += 1;
      }
    }
  }

  for (const lab of labs) {
    const mod = moduleMap.get(lab.module_id);
    if (!mod) continue;
    const phase = phaseStatsMap.get(mod.phase_title);
    if (!phase) continue;
    phase.labsTotal += 1;
    if (passedLabSet.has(lab.id)) {
      phase.labsPassed += 1;
    }
  }

  const phaseBreakdown = phaseOrder.map((title) => phaseStatsMap.get(title)!);

  const totalLessons = orderedLessons.length;
  const completedLessonsCount = orderedLessons.filter((l) =>
    completedLessonSet.has(l.id)
  ).length;
  const totalLabs = labs.length;
  const passedLabsCount = labs.filter((l) => passedLabSet.has(l.id)).length;

  const combinedTotal = totalLessons + totalLabs;
  const combinedDone = completedLessonsCount + passedLabsCount;
  const overallPercent =
    combinedTotal > 0 ? Math.round((combinedDone / combinedTotal) * 100) : 0;

  const examRows =
    !examAttemptsRes.error && examAttemptsRes.data ? examAttemptsRes.data : [];
  const bestExam = examRows[0] ?? null;
  const passedExamWithCert =
    examRows.find((row) => row.passed && row.certificate_code) ?? null;

  const nextLesson =
    orderedLessons.find((l) => !completedLessonSet.has(l.id)) ?? null;

  let ctaLabel = "Start Module 1";
  let ctaHref = orderedLessons[0]
    ? `/course/${orderedLessons[0].slug}`
    : "/course";

  if (nextLesson) {
    ctaLabel =
      completedLessonsCount > 0
        ? `Resume Module ${nextLesson.moduleNumber}: ${nextLesson.title}`
        : `Start Module ${nextLesson.moduleNumber}: ${nextLesson.title}`;
    ctaHref = `/course/${nextLesson.slug}`;
  } else if (!passedExamWithCert) {
    ctaLabel = "Take the Final Exam";
    ctaHref = "/exam";
  } else {
    ctaLabel = "View Official Certificate";
    ctaHref = "/certificate";
  }

  const recentTopics: RecentTopicRow[] = [];
  for (const row of topicReadsRes.data ?? []) {
    const rawTopic = row.topics as
      | { id: string; slug: string; title: string; summary: string }
      | Array<{ id: string; slug: string; title: string; summary: string }>
      | null;
    const topic = Array.isArray(rawTopic) ? rawTopic[0] : rawTopic;
    if (!topic) continue;
    recentTopics.push({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      summary: topic.summary,
      lastReadAt: row.last_read_at,
    });
  }

  const recentLabs: RecentLabActivity[] = (labAttemptsRes.data ?? [])
    .slice(0, 5)
    .map((attempt) => {
      const lab = labMap.get(attempt.lab_id);
      const mod = lab ? moduleMap.get(lab.module_id) : undefined;
      return {
        labId: attempt.lab_id,
        slug: lab?.slug ?? "",
        title: lab?.title ?? "Practice Lab",
        moduleNumber: mod?.module_number ?? 0,
        passed: Boolean(attempt.passed),
        score: typeof attempt.score === "number" ? attempt.score : 0,
        lastAttemptedAt: attempt.last_attempted_at,
      };
    })
    .filter((item) => item.slug.length > 0);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero Welcome & Next Action Card */}
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              Student Dashboard
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Welcome back, {displayName}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Track your progress across all 8 phases, jump straight back into
              your next lesson, and prepare for your certificate and technical
              interviews.
            </p>
          </div>

          <Link
            href={ctaHref}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] lg:max-w-sm"
          >
            <span className="truncate">{ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        {/* 3-Stat Strip */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Lessons</span>
              <BookOpen className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
              {completedLessonsCount} / {totalLessons}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Labs Passed</span>
              <FlaskConical
                className="h-4 w-4 text-[#1B3B8C]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
              {passedLabsCount} / {totalLabs}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Best Exam</span>
              <Award
                className={`h-4 w-4 ${
                  passedExamWithCert ? "text-[#15803D]" : "text-[#1B3B8C]"
                }`}
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
              {bestExam ? `${bestExam.score_percent}%` : "Not Taken"}
            </p>
          </div>
        </div>

        {/* Overall Mastery Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#475569]">Overall Course &amp; Lab Mastery</span>
            <span className="font-mono text-[#0F172A] tabular-nums">
              {overallPercent}%
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className={`h-full rounded-full transition-all ${
                overallPercent >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
              }`}
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* 8-Phase Mastery Breakdown Grid */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              8-Phase Mastery Breakdown
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Lessons and hands-on labs tracked side by side for every phase.
            </p>
          </div>
          <Link
            href="/course"
            className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
          >
            View full curriculum
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {phaseBreakdown.map((phase) => {
            const pTotal = phase.lessonsTotal + phase.labsTotal;
            const pDone = phase.lessonsDone + phase.labsPassed;
            const pct = pTotal > 0 ? Math.round((pDone / pTotal) * 100) : 0;
            const complete = pTotal > 0 && pDone >= pTotal;

            return (
              <div
                key={phase.phaseTitle}
                className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {phase.phaseTitle}
                  </h3>
                  {complete ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-medium text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Done
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-[#475569] tabular-nums">
                      {pct}%
                    </span>
                  )}
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full rounded-full ${
                      complete ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#475569] tabular-nums">
                  <span>
                    Lessons: {phase.lessonsDone} / {phase.lessonsTotal}
                  </span>
                  <span>
                    Labs: {phase.labsPassed} / {phase.labsTotal}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Bottom Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recently Read Topics & Recent Lab Activity */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Library
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Recently Read Topics
                </h2>
              </div>
              <Link
                href="/topics"
                className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
              >
                Open Topic Library
              </Link>
            </div>

            {recentTopics.length === 0 ? (
              <p className="mt-4 text-sm text-[#475569]">
                You have not opened any Topic Library guides yet. Start with any
                quick reference in the Topic Library.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2E8F0]">
                {recentTopics.map((topic) => (
                  <li key={topic.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/topics/${topic.slug}`}
                      className="group flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                          {topic.title}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#475569]">
                          {topic.summary}
                        </p>
                      </div>
                      <span
                        className="shrink-0 text-[11px] text-[#64748B]"
                        suppressHydrationWarning
                      >
                        {formatShortDate(topic.lastReadAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FlaskConical
                  className="h-4 w-4 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Recent Lab Activity
                </h2>
              </div>
              <Link
                href="/labs"
                className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
              >
                All Practice Labs
              </Link>
            </div>

            {recentLabs.length === 0 ? (
              <p className="mt-4 text-sm text-[#475569]">
                No lab attempts recorded yet. Try an interactive subnetting
                drill, CLI trace, or troubleshooting quiz.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2E8F0]">
                {recentLabs.map((item) => (
                  <li key={item.labId} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/labs/${item.slug}`}
                      className="group flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                          {item.moduleNumber > 0
                            ? `M${String(item.moduleNumber).padStart(2, "0")}: ${item.title}`
                            : item.title}
                        </p>
                        <p
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#64748B]"
                          suppressHydrationWarning
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatShortDate(item.lastAttemptedAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                          item.passed
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                        }`}
                      >
                        {item.passed ? `Passed ${item.score}%` : `${item.score}%`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right: Exam & Credential + Career Interview Prep */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Exam &amp; Credential
              </h2>
            </div>

            {passedExamWithCert && passedExamWithCert.certificate_code ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Official Credential Earned
                  </span>
                  <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                    Best Score: {bestExam?.score_percent ?? passedExamWithCert.score_percent}%
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#166534]">
                    ID: {passedExamWithCert.certificate_code}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/certificate"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                  >
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>View &amp; Print Certificate</span>
                  </Link>
                  <Link
                    href={`/verify/${encodeURIComponent(passedExamWithCert.certificate_code)}`}
                    className="inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] hover:bg-[#EFF4FC]"
                  >
                    Open Public Verify Link
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm leading-relaxed text-[#475569]">
                  {bestExam
                    ? `Your best attempt so far is ${bestExam.score_percent}%. Score 75% or higher on the 30-question exam to unlock your certificate.`
                    : "Pass the timed 30-question final exam with 75% or higher to earn a printable, publicly verifiable OrionCampus certificate."}
                </p>
                <Link
                  href="/exam"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  <span>{bestExam ? "Retake Final Exam" : "Go to Final Exam"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-6">
            <div className="flex items-center gap-2">
              <Briefcase
                className="h-5 w-5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Career Interview Prep
              </h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              Practice 40 speakable questions for Junior Network Engineer, NOC
              L1/L2, CCNA Enterprise, and MikroTik ISP roles—plus a timed
              5-question mock interview mode.
            </p>
            <Link
              href="/interview-prep"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              <span>Open Interview Prep</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>

          {cyberCourse && cyberLessons.length > 0 && (
            <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield
                    className="h-5 w-5 text-[#1B3B8C]"
                    aria-hidden="true"
                  />
                  <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                    Cybersecurity Track
                  </h2>
                </div>
                <span className="rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
                  Active
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                4-Class, 16-Phase, 64-Module flagship curriculum from Jr.
                Security Analyst to Principal Researcher &amp; Architect.
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-medium text-[#475569] tabular-nums">
                  <span>Modules completed</span>
                  <span className="font-mono text-[#0F172A]">
                    {cyberCompletedCount} / {cyberLessons.length}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-[#1B3B8C]"
                    style={{
                      width: `${Math.round(
                        (cyberCompletedCount / cyberLessons.length) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <Link
                href="/course?track=cybersecurity"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC]"
              >
                <span>Open Cybersecurity Roadmap</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
