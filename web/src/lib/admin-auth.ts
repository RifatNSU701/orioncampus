import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin";
  status: "active";
}

export type RequireAdminResult =
  | { ok: true; admin: AdminProfile }
  | { ok: false; status: 401 | 403 | 500; error: string };

export async function requireAdmin(): Promise<RequireAdminResult> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      status: 500,
      error:
        "Supabase environment variables are not configured yet on this server.",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        ok: false,
        status: 401,
        error: "Please sign in to access the administrator portal.",
      };
    }

    const supabaseAdmin = createAdminClient();
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name, role, status")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return {
        ok: false,
        status: 500,
        error: "Could not verify administrator permissions right now.",
      };
    }

    if (!profile || profile.role !== "admin" || profile.status !== "active") {
      return {
        ok: false,
        status: 403,
        error:
          "Access denied: This portal is restricted to the OrionCampus administrator.",
      };
    }

    return {
      ok: true,
      admin: {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        role: "admin",
        status: "active",
      },
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not verify administrator access right now.";
    return {
      ok: false,
      status: 500,
      error: message,
    };
  }
}
