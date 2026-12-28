import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { fetchAdminDashboardData } from "@/lib/admin-data";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const payload = await fetchAdminDashboardData();
    return NextResponse.json(payload);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not load user records from Supabase.";
    return NextResponse.json(
      { error: `Failed to load admin dashboard data: ${message}` },
      { status: 500 }
    );
  }
}
