import type { Metadata } from "next";
import { InterviewPrepClient } from "@/components/interview/InterviewPrepClient";

export const metadata: Metadata = {
  title: "Interview Prep",
  description:
    "110 plain-English Networking, Cybersecurity, and Systems Analysis & Design interview questions with timed 5-question mock interviews across 11 roles.",
};

export default function InterviewPrepPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <InterviewPrepClient />
    </div>
  );
}
