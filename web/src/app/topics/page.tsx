import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Topic Library",
  description:
    "Searchable plain-English explanations of Networking concepts and commands.",
};

export default function TopicsPage() {
  return (
    <PlaceholderPage
      sectionLabel="Reference Library"
      phaseLabel="Upcoming Phase"
      title="Searchable Topic Library"
      description="Look up any Networking concept, protocol, or command anytime and read a focused summary without wading through long articles."
      plannedItems={[
        "Instant keyword and tag filtering across Networking topics.",
        "Short, plain-English reference entries formatted with clean examples.",
        "Automatic reading history so you can revisit topics you studied earlier.",
        "Direct links back to the full lesson where each topic is taught in depth.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/course", label: "View Course Outline" }}
    />
  );
}
