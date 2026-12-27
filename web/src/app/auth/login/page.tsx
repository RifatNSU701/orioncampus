import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your OrionCampus student or admin account.",
};

export default function LoginPage() {
  return (
    <PlaceholderPage
      sectionLabel="Account Access"
      phaseLabel="Upcoming Phase"
      title="Sign In to OrionCampus"
      description="Authentication will connect to Supabase Auth so your lesson progress, lab attempts, and reading history stay synced across devices."
      plannedItems={[
        "Email and password sign-in backed by Supabase Auth.",
        "Secure cookie-based session refresh handled on the server.",
        "Friendly error messages and direct link to password recovery.",
        "Automatic redirect back to the lesson or lab you opened.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/auth/signup", label: "Need an Account?" }}
    />
  );
}
