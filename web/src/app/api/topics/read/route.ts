import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Topic tracking is not configured yet on this server." },
      { status: 500 }
    );
  }

  let body: { topicId?: unknown };
  try {
    body = (await request.json()) as { topicId?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (typeof body.topicId !== "string" || !UUID_REGEX.test(body.topicId)) {
    return NextResponse.json(
      { error: "Please provide a valid topicId." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("record_topic_read", {
      p_topic_id: body.topicId,
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not record topic read." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while recording topic read." },
      { status: 500 }
    );
  }
}
