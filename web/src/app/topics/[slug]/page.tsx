import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Eye } from "lucide-react";
import { fetchTopicDetailData } from "@/lib/topics-data";
import { InlineMathText, LessonMarkdown } from "@/components/LessonMarkdown";
import { TopicReadTracker } from "@/components/TopicReadTracker";

export const metadata: Metadata = {
  title: "Topic Guide",
  description:
    "Plain-English Networking and Cybersecurity reference guide on OrionCampus.",
};

function TopicLoadingState() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Topic Library
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading topic guide...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Preparing the explanation and related lessons.
        </p>
      </div>
    </section>
  );
}

async function TopicDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchTopicDetailData(slug);

  if (!data) {
    notFound();
  }

  const { topic, relatedTopics } = data;

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <TopicReadTracker
        topicId={topic.id}
        slug={topic.slug}
        title={topic.title}
        summary={topic.summary}
        tags={topic.tags}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Topic breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]"
      >
        <Link
          href="/topics"
          className="inline-flex items-center gap-1 font-medium text-[#1B3B8C] hover:text-[#152E6E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Topic Library</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#334155]">{topic.title}</span>
      </nav>

      {/* Header */}
      <header className="mt-5 border-b border-[#E2E8F0] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                topic.sectorSlug === "cybersecurity"
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                  : topic.sectorSlug === "systems-analysis-design"
                    ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                    : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
              }`}
            >
              {topic.sectorName}
            </span>
            {topic.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[11px] text-[#334155]"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#64748B] tabular-nums">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {topic.readCount} reads
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl leading-[1.15] font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          {topic.title}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          <InlineMathText content={topic.summary} />
        </p>
      </header>

      {/* Article Body */}
      <div className="mt-7 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-9">
        <LessonMarkdown content={topic.contentMarkdown} />
      </div>

      {/* Connected Learning Card */}
      {topic.relatedLessonSlug && (
        <div className="mt-6 rounded-xl border border-[#DBEAFE] bg-[#EFF4FC] p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] text-[#1B3B8C]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                  Connected Course Lesson
                  {topic.relatedModuleNumber
                    ? ` · Module ${topic.relatedModuleNumber}`
                    : ""}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                  {topic.relatedLessonTitle ||
                    `Open the full ${topic.sectorName} lesson`}
                </p>
              </div>
            </div>

            <Link
              href={`/course/${topic.relatedLessonSlug}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <span>Open Full Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Related Topics Row */}
      {relatedTopics.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
            Related Topics
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {relatedTopics.map((item) => (
              <Link
                key={item.id}
                href={`/topics/${item.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 transition-colors hover:border-[#1B3B8C]/40"
              >
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#475569]">
                    <InlineMathText content={item.summary} />
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#1B3B8C]">
                  Read guide
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 border-t border-[#E2E8F0] pt-6">
        <Link
          href="/topics"
          className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Topic Library</span>
        </Link>
      </div>
    </article>
  );
}

export default function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<TopicLoadingState />}>
      <TopicDetailContent params={params} />
    </Suspense>
  );
}
