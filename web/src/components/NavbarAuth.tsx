"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface NavbarUser {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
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

    async function fetchProfileEnhancement(
      authId: string,
      email: string,
      fallbackName: string | null
    ) {
      let fullName = fallbackName;
      let avatarUrl: string | null = null;

      try {
        const res = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", authId)
          .maybeSingle();

        if (!res.error && res.data) {
          if (res.data.full_name?.trim()) {
            fullName = res.data.full_name.trim();
          }
          if (typeof res.data.avatar_url === "string" && res.data.avatar_url.trim()) {
            avatarUrl = res.data.avatar_url.trim();
          }
        } else {
          // Graceful fallback if migration 018 (avatar_url) has not been run yet.
          const fallbackRes = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", authId)
            .maybeSingle();
          if (fallbackRes.data?.full_name?.trim()) {
            fullName = fallbackRes.data.full_name.trim();
          }
        }
      } catch {
        // Keep metadata defaults if profile fetch fails transiently.
      }

      if (active) {
        setUser({ id: authId, email, fullName, avatarUrl });
        setReady(true);
      }
    }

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

        await fetchProfileEnhancement(
          authUser.id,
          authUser.email ?? "",
          metadataName
        );
      } catch {
        if (!active) return;
        setUser(null);
        setReady(true);
      }
    }

    void loadUser();

    function handleProfileUpdated(event: Event) {
      if (!active) return;
      const detail = (
        event as CustomEvent<{
          fullName?: string | null;
          avatarUrl?: string | null;
        }>
      ).detail;
      if (!detail) return;
      setUser((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          fullName:
            "fullName" in detail ? (detail.fullName ?? null) : prev.fullName,
          avatarUrl:
            "avatarUrl" in detail ? (detail.avatarUrl ?? null) : prev.avatarUrl,
        };
      });
    }

    window.addEventListener("orioncampus:profile-updated", handleProfileUpdated);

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

      void fetchProfileEnhancement(
        sessionUser.id,
        sessionUser.email ?? "",
        metadataName
      );
    });

    return () => {
      active = false;
      window.removeEventListener(
        "orioncampus:profile-updated",
        handleProfileUpdated
      );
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
      <div className="flex items-center gap-2.5" aria-hidden="true">
        <span className="h-9 w-[104px] rounded-md border border-[#E2E8F0] bg-[#FAF9F6]" />
        <span className="h-9 w-[88px] rounded-md bg-[#E2E8F0]" />
      </div>
    ) : (
      <div
        className="mt-3 flex flex-col gap-2 border-t border-[#E2E8F0] pt-3"
        aria-hidden="true"
      >
        <span className="h-10 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6]" />
      </div>
    );
  }

  if (user) {
    const displayName = getDisplayName(user);
    const initials = getInitials(user);

    const avatarNode = user.avatarUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatarUrl}
        alt={displayName}
        className="h-8 w-8 shrink-0 rounded-full border border-[#CBD5E1] object-cover"
      />
    ) : (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-xs font-semibold text-[#1B3B8C]">
        {initials}
      </span>
    );

    if (variant === "mobile") {
      return (
        <div className="mt-3 flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-3">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/profile"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 transition-colors hover:border-[#CBD5E1]"
          >
            {avatarNode}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#0F172A]">
                {displayName}
              </p>
              <p className="truncate text-xs text-[#64748B]">View Profile</p>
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
      <div className="flex items-center gap-2.5">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#BFDBFE] bg-[#EFF4FC] px-3.5 py-2 text-sm font-semibold text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#1B3B8C] hover:text-[#FFFFFF]"
        >
          <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Dashboard</span>
        </Link>

        <Link
          href="/profile"
          title="Open Profile Settings"
          className="flex items-center gap-2 rounded-full border border-transparent py-1 pr-2.5 pl-1 transition-colors hover:border-[#E2E8F0] hover:bg-[#FAF9F6]"
        >
          {avatarNode}
          <span className="max-w-[118px] truncate text-sm font-medium text-[#0F172A]">
            {displayName}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          aria-label="Sign out"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
          <span className="hidden xl:inline">
            {signingOut ? "Signing out..." : "Sign Out"}
          </span>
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
    <div className="flex items-center gap-2.5">
      <Link
        href="/auth/login"
        className="whitespace-nowrap rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
      >
        Sign In
      </Link>
      <Link
        href="/auth/signup"
        className="whitespace-nowrap rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
      >
        Get Started
      </Link>
    </div>
  );
}
