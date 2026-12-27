import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Recover access to your OrionCampus account.",
};

export default function ForgotPasswordPage() {
  return (
    <PlaceholderPage
      sectionLabel="Account Recovery"
      phaseLabel="Upcoming Phase"
      title="Reset Your Password"
      description="Password recovery will send a secure reset link through Supabase Auth so you can regain access without losing your progress."
      plannedItems={[
        "Request a one-time password reset link by email.",
        "Safe verification screen confirming when an email has been sent.",
        "Simple form to choose a new password once redirected back.",
      ]}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/auth/login", label: "Return to Sign In" }}
    />
  );
}
