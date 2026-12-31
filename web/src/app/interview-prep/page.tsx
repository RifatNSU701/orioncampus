import type { Metadata } from "next";
import { InterviewPrepClient } from "@/components/interview/InterviewPrepClient";

export const metadata: Metadata = {
  title: "Interview Prep",
  description:
    "80 plain-English Networking and Cybersecurity interview questions with timed 5-question mock interviews across 8 engineering roles.",
};

export default function InterviewPrepPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <InterviewPrepClient />
    </div>
  );
}
