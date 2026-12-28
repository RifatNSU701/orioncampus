"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Your password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check and try again.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError(
        "Sign-up is not available yet because Supabase settings are missing."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        const lower = signUpError.message.toLowerCase();
        if (lower.includes("already registered") || lower.includes("exists")) {
          setError(
            "An account with this email address already exists. Try signing in instead."
          );
        } else {
          setError(signUpError.message || "Could not create your account.");
        }
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/course");
        router.refresh();
        return;
      }

      setConfirmationEmail(trimmedEmail);
      setLoading(false);
    } catch {
      setError("Something went wrong while creating your account. Please try again.");
      setLoading(false);
    }
  }

  if (confirmationEmail) {
    return (
      <section className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 text-center sm:p-9">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4]">
            <CheckCircle2 className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
            Check your inbox
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            We sent a confirmation link to{" "}
            <span className="font-medium text-[#0F172A]">
              {confirmationEmail}
            </span>
            . Open that link to finish activating your account and start the
            Networking course.
          </p>
          <div className="mt-7 flex flex-col gap-2.5">
            <Link
              href="/auth/login"
              className="rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              Go to Sign In
            </Link>
            <Link
              href="/"
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]">
            <BrandLogo size="md" priority />
          </Link>
          <h1 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Save your course progress, lab results, and reading history.
          </p>
        </div>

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

        <div className="mt-6">
          <GoogleAuthButton
            label="Continue with Google"
            onError={(msg) => setError(msg)}
            disabled={loading}
          />
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8F0]" />
          <span className="text-xs font-medium tracking-wider text-[#64748B] uppercase">
            Or with email
          </span>
          <div className="h-px flex-1 bg-[#E2E8F0]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="signup-name"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Amina Rahman"
              className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-confirm-password"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Confirm password
            </label>
            <input
              id="signup-confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{loading ? "Creating account..." : "Create Account"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#475569]">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
