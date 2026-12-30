"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/dashboard";
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\")
  ) {
    return "/dashboard";
  }
  return trimmed;
}

function mapUrlError(code: string | null): string {
  switch (code) {
    case "suspended":
      return "Your account has been suspended. Please contact the OrionCampus administrator for help.";
    case "missing_code":
      return "The sign-in link was incomplete. Please try signing in again.";
    case "exchange_failed":
      return "We could not finish signing you in. Please try again.";
    case "not_configured":
      return "Sign-in is not available yet because Supabase settings are missing.";
    default:
      return "";
  }
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const urlError = mapUrlError(searchParams.get("error"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const displayError = error || urlError;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError(
        "Sign-in is not available yet because Supabase settings are missing."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

      if (signInError) {
        if (signInError.message.toLowerCase().includes("banned")) {
          setError(
            "Your account has been suspended. Please contact the OrionCampus administrator for help."
          );
        } else if (
          signInError.message.toLowerCase().includes("email not confirmed")
        ) {
          setError(
            "Please confirm your email address using the link sent to your inbox before signing in."
          );
        } else {
          setError("Incorrect email or password. Please try again.");
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("status")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profile?.status === "suspended") {
          await supabase.auth.signOut();
          setError(
            "Your account has been suspended. Please contact the OrionCampus administrator for help."
          );
          setLoading(false);
          return;
        }

        await supabase
          .from("profiles")
          .update({ last_active_at: new Date().toISOString() })
          .eq("id", data.user.id);
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Something went wrong while signing in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 sm:p-9">
      <div className="flex flex-col items-center text-center">
        <Link href="/" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]">
          <BrandLogo size="md" priority />
        </Link>
        <h1 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
          Sign in to your account
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Continue your Networking course, lab practice, and saved reading list.
        </p>
      </div>

      {displayError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm leading-relaxed text-[#92400E]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <span>{displayError}</span>
        </div>
      )}

      <div className="mt-6">
        <GoogleAuthButton
          label="Continue with Google"
          nextPath={nextPath === "/dashboard" ? undefined : nextPath}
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
            htmlFor="login-email"
            className="block text-sm font-medium text-[#0F172A]"
          >
            Email address
          </label>
          <input
            id="login-email"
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
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-xs font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
            >
              Forgot your password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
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
          <span>{loading ? "Signing in..." : "Sign In"}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#475569]">
        New to OrionCampus?{" "}
        <Link
          href="/auth/signup"
          className="font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-9 text-center text-sm text-[#475569]">
            Loading sign-in form...
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
    </section>
  );
}
