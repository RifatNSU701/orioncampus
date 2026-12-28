import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchLessonDetailData } from "@/lib/course-data";
import { LessonReaderShell } from "@/components/LessonReaderShell";

export const metadata: Metadata = {
  title: "Networking Lesson",
  description:
    "Plain-English Networking lesson from Complete Networking Mastery on OrionCampus.",
};

function LessonLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Networking Course
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading lesson...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Preparing the lesson content and course outline.
        </p>
      </div>
    </section>
  );
}

async function LessonContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchLessonDetailData(slug);

  if (!data) {
    notFound();
  }

  return <LessonReaderShell data={data} />;
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<LessonLoadingState />}>
      <LessonContent params={params} />
    </Suspense>
  );
}
