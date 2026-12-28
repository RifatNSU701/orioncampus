"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Shield } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const ACCESS_DENIED_MESSAGE =
  "Access denied: This portal is restricted to the OrionCampus administrator.";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your administrator email address.");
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

      if (signInError || !data.user) {
        setError("Incorrect email or password. Please try again.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", data.user.id)
        .maybeSingle();

      if (
        profileError ||
        !profile ||
        profile.role !== "admin" ||
        profile.status !== "active"
      ) {
        setError(ACCESS_DENIED_MESSAGE);
        setLoading(false);
        return;
      }

      await supabase
        .from("profiles")
        .update({ last_active_at: new Date().toISOString() })
        .eq("id", data.user.id);

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong while signing in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="w-full max-w-md rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]"
          >
            <BrandLogo size="sm" priority />
          </Link>

          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#334155]">
            <Shield className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
            Administrator Access Only
          </span>

          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Sign in with your OrionCampus administrator account to manage users
            and review activity.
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
            label="Sign in with Google"
            nextPath="/admin"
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
              htmlFor="admin-email"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@orioncampus.org"
              className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Password
            </label>
            <input
              id="admin-password"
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
            <span>{loading ? "Checking access..." : "Sign In"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#475569]">
          <Link
            href="/"
            className="font-medium text-[#475569] transition-colors hover:text-[#1B3B8C]"
          >
            Return to OrionCampus
          </Link>
        </p>
      </div>
    </section>
  );
}
