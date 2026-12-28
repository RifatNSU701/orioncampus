"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError(
        "Password reset is not available yet because Supabase settings are missing."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
        }
      );

      if (resetError) {
        setError(
          resetError.message ||
            "Could not send the reset email. Please try again."
        );
        setLoading(false);
        return;
      }

      setSubmittedEmail(trimmedEmail);
      setLoading(false);
    } catch {
      setError(
        "Something went wrong while sending the reset email. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]">
            <BrandLogo size="md" priority />
          </Link>
          <h1 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
            Reset your password
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Enter your email address and we will send you a link to set a new
            password.
          </p>
        </div>

        {submittedEmail ? (
          <div className="mt-6">
            <div className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm leading-relaxed text-[#166534]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <span>
                Check your inbox at{" "}
                <strong className="font-medium text-[#0F172A]">
                  {submittedEmail}
                </strong>
                . If an account exists with that email, you will receive a
                password reset link shortly.
              </span>
            </div>

            <Link
              href="/auth/login"
              className="mt-6 flex w-full items-center justify-center rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm leading-relaxed text-[#92400E]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Email address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{loading ? "Sending link..." : "Send Reset Link"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#475569]">
              Remembered your password?{" "}
              <Link
                href="/auth/login"
                className="font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                Back to sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
