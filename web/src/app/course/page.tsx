import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Networking Course",
  description:
    "The flagship zero-to-advanced Networking course on OrionCampus.",
};

export default function CoursePage() {
  return (
    <PlaceholderPage
      sectionLabel="Networking Sector"
      phaseLabel="Upcoming Phase"
      title="Networking Course Curriculum"
      description="One structured path that takes you from basic devices and cables all the way to routing, core services, and everyday troubleshooting."
      plannedItems={[
        "Ordered learning phases with clear lesson summaries and time estimates.",
        "Plain-English markdown lessons paired with short key takeaway lists.",
        "Saved completion tracking synced to your OrionCampus account.",
        "Direct links from each module to matching practice labs and library topics.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/topics", label: "Preview Topic Library" }}
    />
  );
}
