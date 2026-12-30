import type { Metadata } from "next";
import { InterviewPrepClient } from "@/components/interview/InterviewPrepClient";

export const metadata: Metadata = {
  title: "Interview Prep",
  description:
    "40 plain-English Networking interview questions and a timed 5-question mock interview for Junior Network Engineer, NOC L1/L2, CCNA Enterprise, and MikroTik ISP roles.",
};

export default function InterviewPrepPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <InterviewPrepClient />
    </div>
  );
}
