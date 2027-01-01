import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CYBERSECURITY_COURSE_SLUG,
  getStandardCourseTitle,
  ISAD_COURSE_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";

const CANONICAL_ORDER = [
  NETWORKING_COURSE_SLUG,
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
];

async function fetchAllRows<T>(
  queryPage: (
    from: number,
    to: number
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<{ data: T[]; error: string | null }> {
  const PAGE_SIZE = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const res = await queryPage(from, from + PAGE_SIZE - 1);
    if (res.error) return { data: [], error: res.error.message };
    const chunk = res.data ?? [];
    rows.push(...chunk);
    if (chunk.length < PAGE_SIZE) break;
  }
  return { data: rows, error: null };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseAdmin = createAdminClient();

  try {
    const [
      profilesPage,
      coursesRes,
      modulesPage,
      lessonsPage,
      labsPage,
      progressPage,
      labAttemptsPage,
      examsRes,
      enrollmentsRes,
      reviewsRes,
      evaluationsRes,
    ] = await Promise.all([
      fetchAllRows<{
        id: string;
        full_name: string | null;
        email: string;
        created_at: string;
      }>((from, to) =>
        supabaseAdmin
          .from("profiles")
          .select("id, full_name, email, created_at")
          .range(from, to)
      ),
      supabaseAdmin
        .from("courses")
        .select("id, slug, title")
        .eq("is_published", true),
      fetchAllRows<{ id: string; course_id: string }>((from, to) =>
        supabaseAdmin.from("modules").select("id, course_id").range(from, to)
      ),
      fetchAllRows<{ id: string; module_id: string }>((from, to) =>
        supabaseAdmin.from("lessons").select("id, module_id").range(from, to)
      ),
      fetchAllRows<{ id: string; module_id: string }>((from, to) =>
        supabaseAdmin.from("labs").select("id, module_id").range(from, to)
      ),
      fetchAllRows<{ user_id: string; lesson_id: string }>((from, to) =>
        supabaseAdmin
          .from("user_lesson_progress")
          .select("user_id, lesson_id")
          .range(from, to)
      ),
      fetchAllRows<{ user_id: string; lab_id: string; passed: boolean }>(
        (from, to) =>
          supabaseAdmin
            .from("user_lab_attempts")
            .select("user_id, lab_id, passed")
            .range(from, to)
      ),
      supabaseAdmin
        .from("exam_attempts")
        .select("user_id, course_id, course_slug, passed"),
      supabaseAdmin
        .from("course_enrollments")
        .select("user_id, course_id, status"),
      supabaseAdmin
        .from("course_reviews")
        .select(
          "id, user_id, course_id, rating, feedback_type, title, comment, admin_status, admin_note, created_at, updated_at"
        )
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("course_evaluations")
        .select(
          "id, user_id, course_id, clarity_rating, labs_rating, structure_rating, overall_rating, strengths, improvements, submitted_at"
        )
        .order("submitted_at", { ascending: false }),
    ]);

    if (profilesPage.error) throw new Error(profilesPage.error);
    if (coursesRes.error) throw new Error(coursesRes.error.message);
    if (modulesPage.error) throw new Error(modulesPage.error);
    if (lessonsPage.error) throw new Error(lessonsPage.error);
    if (labsPage.error) throw new Error(labsPage.error);
    if (progressPage.error) throw new Error(progressPage.error);
    if (labAttemptsPage.error) throw new Error(labAttemptsPage.error);

    const schemaReady =
      !enrollmentsRes.error && !reviewsRes.error && !evaluationsRes.error;

    const courses = (coursesRes.data ?? [])
      .map((c) => ({
        id: c.id,
        slug: c.slug,
        title: getStandardCourseTitle(c.slug, c.title),
      }))
      .sort((a, b) => {
        const ai = CANONICAL_ORDER.indexOf(a.slug);
        const bi = CANONICAL_ORDER.indexOf(b.slug);
        if (ai !== -1 && bi !== -1) return ai - bi;
        if (ai !== -1) return -1;
        if (bi !== -1) return 1;
        return a.title.localeCompare(b.title);
      });

    const courseById = new Map(courses.map((c) => [c.id, c]));
    const courseIdBySlug = new Map(courses.map((c) => [c.slug, c.id]));
    const profileById = new Map(profilesPage.data.map((p) => [p.id, p]));

    const moduleToCourse = new Map<string, string>();
    const modulesByCourse = new Map<string, string[]>();
    for (const m of modulesPage.data) {
      if (!courseById.has(m.course_id)) continue;
      moduleToCourse.set(m.id, m.course_id);
      const list = modulesByCourse.get(m.course_id) ?? [];
      list.push(m.id);
      modulesByCourse.set(m.course_id, list);
    }

    const lessonIdsByModule = new Map<string, string[]>();
    const lessonToCourse = new Map<string, string>();
    for (const l of lessonsPage.data) {
      const cId = moduleToCourse.get(l.module_id);
      if (!cId) continue;
      lessonToCourse.set(l.id, cId);
      const list = lessonIdsByModule.get(l.module_id) ?? [];
      list.push(l.id);
      lessonIdsByModule.set(l.module_id, list);
    }

    const labsByCourse = new Map<string, number>();
    const labToCourse = new Map<string, string>();
    for (const lab of labsPage.data) {
      const cId = moduleToCourse.get(lab.module_id);
      if (!cId) continue;
      labToCourse.set(lab.id, cId);
      labsByCourse.set(cId, (labsByCourse.get(cId) ?? 0) + 1);
    }

    // Active learners & per-user lesson completions per course.
    const completedLessonsByUser = new Map<string, Set<string>>();
    const activeLearnersByCourse = new Map<string, Set<string>>();
    for (const p of progressPage.data) {
      const cId = lessonToCourse.get(p.lesson_id);
      if (!cId) continue;
      let uSet = completedLessonsByUser.get(p.user_id);
      if (!uSet) {
        uSet = new Set<string>();
        completedLessonsByUser.set(p.user_id, uSet);
      }
      uSet.add(p.lesson_id);
      let aSet = activeLearnersByCourse.get(cId);
      if (!aSet) {
        aSet = new Set<string>();
        activeLearnersByCourse.set(cId, aSet);
      }
      aSet.add(p.user_id);
    }

    const passedLabsByUserCourse = new Map<string, Set<string>>();
    for (const la of labAttemptsPage.data) {
      const cId = labToCourse.get(la.lab_id);
      if (!cId) continue;
      let aSet = activeLearnersByCourse.get(cId);
      if (!aSet) {
        aSet = new Set<string>();
        activeLearnersByCourse.set(cId, aSet);
      }
      aSet.add(la.user_id);
      if (la.passed) {
        const key = `${la.user_id}:${cId}`;
        let set = passedLabsByUserCourse.get(key);
        if (!set) {
          set = new Set<string>();
          passedLabsByUserCourse.set(key, set);
        }
        set.add(la.lab_id);
      }
    }

    const enrolledUsersByCourse = new Map<string, Set<string>>();
    if (!enrollmentsRes.error && enrollmentsRes.data) {
      for (const e of enrollmentsRes.data) {
        if (e.status === "dropped") continue;
        let set = enrolledUsersByCourse.get(e.course_id);
        if (!set) {
          set = new Set<string>();
          enrolledUsersByCourse.set(e.course_id, set);
        }
        set.add(e.user_id);
      }
    }

    const examPassCountByCourse = new Map<string, number>();
    if (!examsRes.error && examsRes.data) {
      for (const ex of examsRes.data) {
        if (!ex.passed) continue;
        const cId = ex.course_id || courseIdBySlug.get(ex.course_slug);
        if (cId) {
          examPassCountByCourse.set(
            cId,
            (examPassCountByCourse.get(cId) ?? 0) + 1
          );
        }
      }
    }

    const rawReviews = !reviewsRes.error && reviewsRes.data ? reviewsRes.data : [];
    const rawEvaluations =
      !evaluationsRes.error && evaluationsRes.data ? evaluationsRes.data : [];

    // Aggregate per-course metrics.
    const courseMetrics = courses.map((course) => {
      const courseModIds = modulesByCourse.get(course.id) ?? [];
      const modulesTotal = courseModIds.length;
      const labsTotal = labsByCourse.get(course.id) ?? 0;

      const enrolledSet = enrolledUsersByCourse.get(course.id) ?? new Set<string>();
      const activeSet = activeLearnersByCourse.get(course.id) ?? new Set<string>();
      const learnerCohort = new Set<string>([...enrolledSet, ...activeSet]);

      let modulePctSum = 0;
      let labPctSum = 0;
      for (const uId of learnerCohort) {
        const doneLessons = completedLessonsByUser.get(uId) ?? new Set<string>();
        let modsDone = 0;
        for (const mId of courseModIds) {
          const mLessons = lessonIdsByModule.get(mId) ?? [];
          if (mLessons.length > 0 && mLessons.every((lid) => doneLessons.has(lid))) {
            modsDone += 1;
          }
        }
        modulePctSum +=
          modulesTotal > 0 ? (modsDone / modulesTotal) * 100 : 0;

        const labsDone = passedLabsByUserCourse.get(`${uId}:${course.id}`)?.size ?? 0;
        labPctSum += labsTotal > 0 ? (labsDone / labsTotal) * 100 : 0;
      }

      const publicReviews = rawReviews.filter(
        (r) => r.course_id === course.id && r.feedback_type === "review"
      );
      const openComplaints = rawReviews.filter(
        (r) =>
          r.course_id === course.id &&
          r.feedback_type === "complaint" &&
          r.admin_status === "open"
      );
      const courseEvals = rawEvaluations.filter(
        (ev) => ev.course_id === course.id
      );

      const avgStarRating =
        publicReviews.length > 0
          ? round1(
              publicReviews.reduce((s, r) => s + r.rating, 0) /
                publicReviews.length
            )
          : 0;
      const avgEvalClarity =
        courseEvals.length > 0
          ? round1(
              courseEvals.reduce((s, e) => s + e.clarity_rating, 0) /
                courseEvals.length
            )
          : 0;
      const avgEvalLabs =
        courseEvals.length > 0
          ? round1(
              courseEvals.reduce((s, e) => s + e.labs_rating, 0) /
                courseEvals.length
            )
          : 0;
      const avgEvalStructure =
        courseEvals.length > 0
          ? round1(
              courseEvals.reduce((s, e) => s + e.structure_rating, 0) /
                courseEvals.length
            )
          : 0;
      const avgEvalOverall =
        courseEvals.length > 0
          ? round1(
              courseEvals.reduce((s, e) => s + e.overall_rating, 0) /
                courseEvals.length
            )
          : 0;

      return {
        course_id: course.id,
        course_slug: course.slug,
        course_title: course.title,
        modules_total: modulesTotal,
        labs_total: labsTotal,
        enrollment_count: enrolledSet.size,
        active_learner_count: activeSet.size,
        avg_module_completion_pct:
          learnerCohort.size > 0 ? round1(modulePctSum / learnerCohort.size) : 0,
        avg_lab_completion_pct:
          learnerCohort.size > 0 ? round1(labPctSum / learnerCohort.size) : 0,
        exam_pass_count: examPassCountByCourse.get(course.id) ?? 0,
        avg_star_rating: avgStarRating,
        review_count: publicReviews.length,
        open_complaint_count: openComplaints.length,
        eval_count: courseEvals.length,
        avg_eval_clarity: avgEvalClarity,
        avg_eval_labs: avgEvalLabs,
        avg_eval_structure: avgEvalStructure,
        avg_eval_overall: avgEvalOverall,
      };
    });

    // Highlights
    const byPopularity = [...courseMetrics].sort(
      (a, b) =>
        b.enrollment_count - a.enrollment_count ||
        b.active_learner_count - a.active_learner_count
    );
    const mostPopular = byPopularity[0] ?? null;

    const ratedCourses = courseMetrics.filter((c) => c.review_count > 0);
    ratedCourses.sort(
      (a, b) =>
        b.avg_star_rating - a.avg_star_rating || b.review_count - a.review_count
    );
    const highestRated = ratedCourses[0] ?? null;

    const activeMetrics = courseMetrics.filter(
      (c) => c.enrollment_count > 0 || c.active_learner_count > 0
    );
    const averageCompletionRate =
      activeMetrics.length > 0
        ? round1(
            activeMetrics.reduce((s, c) => s + c.avg_module_completion_pct, 0) /
              activeMetrics.length
          )
        : 0;

    const openComplaintsCount = rawReviews.filter(
      (r) => r.feedback_type === "complaint" && r.admin_status === "open"
    ).length;

    // 30-day daily registration trend (UTC).
    const today = new Date();
    const todayUtc = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );
    const dayCounts = new Map<string, number>();
    const dailySignups: Array<{ date: string; label: string; count: number }> =
      [];
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(todayUtc.getTime() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(d);
      dayCounts.set(iso, 0);
      dailySignups.push({ date: iso, label, count: 0 });
    }
    for (const profile of profilesPage.data) {
      const iso = (profile.created_at ?? "").slice(0, 10);
      if (dayCounts.has(iso)) {
        dayCounts.set(iso, (dayCounts.get(iso) ?? 0) + 1);
      }
    }
    for (const point of dailySignups) {
      point.count = dayCounts.get(point.date) ?? 0;
    }

    const reviewsAndComplaints = rawReviews.map((row) => {
      const student = profileById.get(row.user_id);
      const course = courseById.get(row.course_id);
      return {
        id: row.id,
        course_id: row.course_id,
        course_slug: course?.slug ?? "",
        course_title: course?.title ?? "OrionCampus Course",
        user_id: row.user_id,
        student_name:
          student?.full_name?.trim() ||
          student?.email?.split("@")[0] ||
          "Student",
        student_email: student?.email ?? "",
        rating: row.rating,
        feedback_type: row.feedback_type,
        title: row.title,
        comment: row.comment,
        admin_status: row.admin_status,
        admin_note: row.admin_note,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
    });

    const evaluations = rawEvaluations.map((row) => {
      const student = profileById.get(row.user_id);
      const course = courseById.get(row.course_id);
      return {
        id: row.id,
        course_id: row.course_id,
        course_slug: course?.slug ?? "",
        course_title: course?.title ?? "OrionCampus Course",
        user_id: row.user_id,
        student_name:
          student?.full_name?.trim() ||
          student?.email?.split("@")[0] ||
          "Student",
        student_email: student?.email ?? "",
        clarity_rating: row.clarity_rating,
        labs_rating: row.labs_rating,
        structure_rating: row.structure_rating,
        overall_rating: row.overall_rating,
        strengths: row.strengths,
        improvements: row.improvements,
        submitted_at: row.submitted_at,
      };
    });

    return NextResponse.json({
      schemaReady,
      highlights: {
        mostPopularCourse: mostPopular
          ? {
              title: mostPopular.course_title,
              enrollments: mostPopular.enrollment_count,
              activeLearners: mostPopular.active_learner_count,
            }
          : null,
        highestEnrollmentCount: mostPopular?.enrollment_count ?? 0,
        highestRatedCourse: highestRated
          ? {
              title: highestRated.course_title,
              rating: highestRated.avg_star_rating,
              reviewCount: highestRated.review_count,
            }
          : null,
        averageCompletionRate,
        openComplaintsCount,
        totalEnrollments: courseMetrics.reduce(
          (s, c) => s + c.enrollment_count,
          0
        ),
        totalReviews: rawReviews.filter((r) => r.feedback_type === "review")
          .length,
        totalEvaluations: rawEvaluations.length,
      },
      courseMetrics,
      dailySignups,
      reviewsAndComplaints,
      evaluations,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not load admin analytics.",
      },
      { status: 500 }
    );
  }
}
