import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const result = await requireAdmin();

  if (result.ok) {
    return NextResponse.json({
      isAdmin: true,
      email: result.admin.email,
    });
  }

  return NextResponse.json(
    {
      isAdmin: false,
      error: result.error,
    },
    { status: result.status }
  );
}
