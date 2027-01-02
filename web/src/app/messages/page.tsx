import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MessagesClient } from "@/components/chat/MessagesClient";

export const metadata: Metadata = {
  title: "Messages",
  description:
    "Connect in real time across Course Rooms, custom study groups, and peer-to-peer direct messages on OrionCampus.",
};

function MessagesLoading() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Student Communication
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading Messages...
        </h1>
      </div>
    </section>
  );
}

async function MessagesContent({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; course?: string }>;
}) {
  const params = await searchParams;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      redirect("/auth/login?next=/messages");
    }
  }

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            OrionCampus Communication Hub
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
            Messages &amp; Course Rooms
          </h1>
        </div>
      </header>

      <MessagesClient
        initialRoomId={typeof params.room === "string" ? params.room : ""}
        initialCourseParam={
          typeof params.course === "string" ? params.course : ""
        }
      />
    </section>
  );
}

export default function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; course?: string }>;
}) {
  return (
    <Suspense fallback={<MessagesLoading />}>
      <MessagesContent searchParams={searchParams} />
    </Suspense>
  );
}
