import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Practice Labs",
  description:
    "Interactive subnetting, packet flow, terminal, quiz, and challenge labs.",
};

export default function LabsPage() {
  return (
    <PlaceholderPage
      sectionLabel="Hands-On Practice"
      phaseLabel="Upcoming Phase"
      title="Interactive Practice Labs"
      description="Apply what you learn in guided browser activities designed to build real confidence before exams or technical interviews."
      plannedItems={[
        "Subnetting practice drills with clear step-by-step feedback.",
        "Packet flow walkthroughs showing how data travels hop by hop.",
        "Safe command-line terminal exercises for everyday network checks.",
        "Short quizzes and verified flag challenges with saved scores.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/course", label: "View Course Outline" }}
    />
  );
}
