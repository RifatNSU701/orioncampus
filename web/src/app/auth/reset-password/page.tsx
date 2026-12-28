"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your new password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check and try again.");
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
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(
          updateError.message ||
            "Your reset link may have expired. Request a new link and try again."
        );
        setLoading(false);
        return;
      }

      setUpdated(true);
      setLoading(false);

      redirectTimer.current = setTimeout(() => {
        router.push("/auth/login");
        router.refresh();
      }, 2000);
    } catch {
      setError(
        "Something went wrong while updating your password. Please try again."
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
            Choose a new password
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Enter a new password with at least 8 characters for your account.
          </p>
        </div>

        {updated ? (
          <div className="mt-6">
            <div className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm leading-relaxed text-[#166534]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <span>
                Your password has been updated. Taking you back to the sign-in
                page now.
              </span>
            </div>

            <Link
              href="/auth/login"
              className="mt-6 flex w-full items-center justify-center rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              Continue to Sign In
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
                  htmlFor="new-password"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  New password
                </label>
                <input
                  id="new-password"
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
                  htmlFor="confirm-new-password"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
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
                <span>{loading ? "Saving password..." : "Update Password"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#475569]">
              Need a new reset link?{" "}
              <Link
                href="/auth/forgot-password"
                className="font-medium text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
              >
                Request one here
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
