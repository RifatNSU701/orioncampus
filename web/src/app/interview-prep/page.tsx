import type { Metadata } from "next";
import { InterviewPrepClient } from "@/components/interview/InterviewPrepClient";

export const metadata: Metadata = {
  title: "Interview Prep",
  description:
    "190 plain-English Networking, Cybersecurity, Systems Analysis & Design, Elementary Physics, and Artificial Intelligence interview Q&As across 18 tracks.",
};

export default function InterviewPrepPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <InterviewPrepClient />
    </div>
  );
}
