import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Admin Portal",
  description: "Course, lab, topic library, and student management portal.",
};

export default function AdminPage() {
  return (
    <PlaceholderPage
      sectionLabel="Administration"
      phaseLabel="Restricted Phase"
      title="OrionCampus Admin Portal"
      description="This protected workspace is reserved for active administrators to manage curriculum content, review student status, and audit key changes."
      plannedItems={[
        "Strict server-side role checks powered by the profiles table and is_admin().",
        "Publishing controls for sectors, courses, modules, lessons, and topics.",
        "Safe management of interactive labs and hashed challenge flags.",
        "Searchable audit trail stored in admin_audit_logs.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/auth/login", label: "Admin Sign In" }}
    />
  );
}
