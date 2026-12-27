import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create an OrionCampus account to track your learning progress.",
};

export default function SignupPage() {
  return (
    <PlaceholderPage
      sectionLabel="Account Access"
      phaseLabel="Upcoming Phase"
      title="Create Your Account"
      description="Student registration will connect directly to Supabase Auth and automatically set up your personal profile and progress record."
      plannedItems={[
        "Simple sign-up with your name, email address, and password.",
        "Automatic student profile creation via database trigger.",
        "Personal tracking for completed lessons, lab scores, and saved reads.",
        "Ready to share the same account later on the Android app.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/auth/login", label: "Already Have an Account?" }}
    />
  );
}
