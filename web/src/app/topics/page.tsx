import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { fetchTopicLibraryData } from "@/lib/topics-data";
import { TopicLibraryClient } from "@/components/TopicLibraryClient";

export const metadata: Metadata = {
  title: "Topic Library",
  description:
    "Searchable plain-English Networking, Cybersecurity, Systems Analysis & Design, and Elementary Physics reference guides covering routing, TLS, OWASP, SIEM, SDLC, UML, mechanics, electromagnetism, optics, and modern physics.",
};

function TopicsLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Reference Library
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading Topic Library...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Fetching popular Networking and Cybersecurity topics and your recent
          reading history.
        </p>
      </div>
    </section>
  );
}

async function TopicsLibraryContent() {
  const data = await fetchTopicLibraryData();

  if (data.error) {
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
                Topic Library is not ready yet
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#92400E]">
                {data.error}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Reference Library
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
          Searchable Topic Library
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Quick, plain-English guides for everyday Networking, Cybersecurity,
          Systems Analysis &amp; Design, and Elementary Physics questions, lab
          checks, and interview prep—each linked back to its full course lesson.
        </p>
      </header>

      <section className="mt-8">
        {data.allTopics.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
            No topics have been seeded yet. Run{" "}
            <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
              supabase/migrations/003_topics_library_seed.sql
            </code>{" "}
            and{" "}
            <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
              supabase/migrations/013_cybersecurity_topics_library_seed.sql
            </code>{" "}
            in Supabase.
          </div>
        ) : (
          <TopicLibraryClient
            popularTopics={data.popularTopics}
            allTopics={data.allTopics}
            recentTopics={data.recentTopics}
            availableTags={data.availableTags}
            availableSectors={data.availableSectors}
            isSignedIn={data.isSignedIn}
          />
        )}
      </section>
    </div>
  );
}

export default function TopicsPage() {
  return (
    <Suspense fallback={<TopicsLoadingState />}>
      <TopicsLibraryContent />
    </Suspense>
  );
}
