"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface NavbarUser {
  id: string;
  email: string;
  fullName: string | null;
}

interface NavbarAuthProps {
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}

function getDisplayName(user: NavbarUser): string {
  if (user.fullName && user.fullName.trim().length > 0) {
    return user.fullName.trim();
  }
  return user.email.split("@")[0] || "Student";
}

function getInitials(user: NavbarUser): string {
  const source = user.fullName?.trim() || user.email.split("@")[0] || "S";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function NavbarAuth({
  variant = "desktop",
  onNavigate,
}: NavbarAuthProps) {
  const router = useRouter();
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [ready, setReady] = useState(() => !isSupabaseConfigured());
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createClient();
    let active = true;

    async function loadUser() {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();

        if (!active) return;

        if (!authUser) {
          setUser(null);
          setReady(true);
          return;
        }

        const metadataName =
          typeof authUser.user_metadata?.full_name === "string"
            ? authUser.user_metadata.full_name
            : null;

        setUser({
          id: authUser.id,
          email: authUser.email ?? "",
          fullName: metadataName,
        });
        setReady(true);
      } catch {
        if (!active) return;
        setUser(null);
        setReady(true);
      }
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const sessionUser = session?.user;
      if (!sessionUser) {
        setUser(null);
        setReady(true);
        return;
      }

      const metadataName =
        typeof sessionUser.user_metadata?.full_name === "string"
          ? sessionUser.user_metadata.full_name
          : null;

      setUser({
        id: sessionUser.id,
        email: sessionUser.email ?? "",
        fullName: metadataName,
      });
      setReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;

    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      onNavigate?.();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (!ready) {
    return variant === "desktop" ? (
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-9 w-[78px] rounded-md border border-[#E2E8F0] bg-[#FAF9F6]" />
        <span className="h-9 w-[104px] rounded-md bg-[#E2E8F0]" />
      </div>
    ) : (
      <div className="mt-3 flex flex-col gap-2 border-t border-[#E2E8F0] pt-3" aria-hidden="true">
        <span className="h-10 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6]" />
      </div>
    );
  }

  if (user) {
    const displayName = getDisplayName(user);
    const initials = getInitials(user);

    if (variant === "mobile") {
      return (
        <div className="mt-3 flex flex-col gap-3 border-t border-[#E2E8F0] pt-3">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-[#FAF9F6]"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-xs font-semibold text-[#1B3B8C]">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#0F172A]">
                {displayName}
              </p>
              <p className="truncate text-xs text-[#1B3B8C]">
                Open Dashboard
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 text-[#475569]" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          title="Open Student Dashboard"
          className="flex items-center gap-2.5 rounded-full border border-transparent px-1.5 py-1 pr-2.5 transition-colors hover:border-[#E2E8F0] hover:bg-[#FAF9F6]"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-xs font-semibold text-[#1B3B8C]">
            {initials}
          </span>
          <span className="max-w-[140px] truncate text-sm font-medium text-[#0F172A]">
            {displayName}
          </span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    );
  }

  if (variant === "mobile") {
    return (
      <div className="mt-3 flex flex-col gap-2 border-t border-[#E2E8F0] pt-3">
        <Link
          href="/auth/login"
          onClick={onNavigate}
          className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-center text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
        >
          Sign In
        </Link>
        <Link
          href="/auth/signup"
          onClick={onNavigate}
          className="rounded-md bg-[#1B3B8C] px-4 py-2.5 text-center text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
        >
          Get Started
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/auth/login"
        className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
      >
        Sign In
      </Link>
      <Link
        href="/auth/signup"
        className="rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
      >
        Get Started
      </Link>
    </div>
  );
}
