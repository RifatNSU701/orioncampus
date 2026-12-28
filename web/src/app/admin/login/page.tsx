"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, Shield } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface AdminMeResponse {
  isAdmin?: boolean;
  email?: string;
  error?: string;
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkExistingAdminSession() {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        const data = (await res.json()) as AdminMeResponse;
        if (active && res.ok && data.isAdmin === true) {
          window.location.href = "/admin";
        }
      } catch {
        // Ignore session check failure on initial load; user can sign in below.
      }
    }

    void checkExistingAdminSession();

    return () => {
      active = false;
    };
  }, []);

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
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const res = await fetch("/api/admin/me", { cache: "no-store" });
      const data = (await res.json()) as AdminMeResponse;

      if (res.ok && data.isAdmin === true) {
        window.location.href = "/admin";
        return;
      }

      setError(
        data.error || "Access denied: Administrator privileges required."
      );
    } catch {
      setError("Something went wrong while signing in. Please try again.");
    } finally {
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
            Sign in with your OrionCampus administrator email and password.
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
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
