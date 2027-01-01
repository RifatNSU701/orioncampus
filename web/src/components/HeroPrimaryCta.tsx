"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function HeroPrimaryCta() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createClient();
    let active = true;

    async function checkSession() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (active) {
          setIsSignedIn(Boolean(user));
        }
      } catch {
        if (active) {
          setIsSignedIn(false);
        }
      }
    }

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setIsSignedIn(Boolean(session?.user));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (isSignedIn) {
    return (
      <Link
        href="/dashboard"
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
      >
        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
        <span>Go to Dashboard</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <Link
      href="/courses"
      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
    >
      <span>Explore Curricula</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}
