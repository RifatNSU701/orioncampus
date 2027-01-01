import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const ALLOWED_GENDERS = new Set([
  "Male",
  "Female",
  "Non-binary",
  "Prefer not to say",
]);

const DIAL_CODE_RE = /^\+\d{1,5}$/;
const PHONE_NUMBER_RE = /^[0-9\s\-().]{4,24}$/;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidPastDate(value: string): boolean {
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return false;
  }
  const today = new Date();
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );
  return date.getTime() <= todayUtc;
}

function isAllowedAvatarUrl(url: string, userId: string): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl) return false;
  const base = supabaseUrl.replace(/\/+$/, "");
  const expectedPrefix = `${base}/storage/v1/object/public/avatars/${userId}/`;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    return url.startsWith(expectedPrefix);
  } catch {
    return false;
  }
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const primaryRes = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, phone_country_code, phone_number, date_of_birth, gender, occupation, institute, avatar_url, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (!primaryRes.error && primaryRes.data) {
    return NextResponse.json({
      profile: {
        ...primaryRes.data,
        email: user.email ?? primaryRes.data.email ?? "",
      },
      schemaReady: true,
    });
  }

  if (
    primaryRes.error &&
    (primaryRes.error.code === "42703" ||
      primaryRes.error.message.includes("avatar_url") ||
      primaryRes.error.message.includes("phone_country_code"))
  ) {
    const fallbackRes = await supabase
      .from("profiles")
      .select("id, full_name, email, created_at")
      .eq("id", user.id)
      .maybeSingle();

    return NextResponse.json({
      profile: {
        id: user.id,
        full_name: fallbackRes.data?.full_name ?? "",
        email: user.email ?? fallbackRes.data?.email ?? "",
        phone_country_code: null,
        phone_number: null,
        date_of_birth: null,
        gender: null,
        occupation: null,
        institute: null,
        avatar_url: null,
        created_at: fallbackRes.data?.created_at ?? null,
        updated_at: null,
      },
      schemaReady: false,
    });
  }

  return NextResponse.json(
    { error: primaryRes.error?.message || "Could not load profile." },
    { status: 500 }
  );
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Strictly disallow privileged or immutable fields (role, status, id, email, created_at).
  const updates: Record<string, string | null> = {};

  if ("full_name" in body) {
    if (typeof body.full_name !== "string") {
      return NextResponse.json(
        { error: "Full name must be text." },
        { status: 400 }
      );
    }
    const cleanName = body.full_name.trim().replace(/\s+/g, " ");
    if (cleanName.length < 2 || cleanName.length > 120) {
      return NextResponse.json(
        { error: "Full name must be between 2 and 120 characters." },
        { status: 400 }
      );
    }
    updates.full_name = cleanName;
  }

  if ("phone_country_code" in body) {
    if (body.phone_country_code === null || body.phone_country_code === "") {
      updates.phone_country_code = null;
    } else if (typeof body.phone_country_code === "string") {
      const code = body.phone_country_code.trim();
      if (!DIAL_CODE_RE.test(code)) {
        return NextResponse.json(
          { error: "Please select a valid country dial code." },
          { status: 400 }
        );
      }
      updates.phone_country_code = code;
    } else {
      return NextResponse.json(
        { error: "Invalid country dial code." },
        { status: 400 }
      );
    }
  }

  if ("phone_number" in body) {
    if (body.phone_number === null || body.phone_number === "") {
      updates.phone_number = null;
    } else if (typeof body.phone_number === "string") {
      const phone = body.phone_number.trim();
      if (!PHONE_NUMBER_RE.test(phone)) {
        return NextResponse.json(
          { error: "Phone number must be 4 to 24 digits or separators." },
          { status: 400 }
        );
      }
      updates.phone_number = phone;
    } else {
      return NextResponse.json(
        { error: "Invalid phone number." },
        { status: 400 }
      );
    }
  }

  if ("date_of_birth" in body) {
    if (body.date_of_birth === null || body.date_of_birth === "") {
      updates.date_of_birth = null;
    } else if (typeof body.date_of_birth === "string") {
      const dob = body.date_of_birth.trim();
      if (!isValidPastDate(dob)) {
        return NextResponse.json(
          { error: "Please enter a valid date of birth not in the future." },
          { status: 400 }
        );
      }
      updates.date_of_birth = dob;
    } else {
      return NextResponse.json(
        { error: "Invalid date of birth." },
        { status: 400 }
      );
    }
  }

  if ("gender" in body) {
    if (body.gender === null || body.gender === "") {
      updates.gender = null;
    } else if (typeof body.gender === "string") {
      const gender = body.gender.trim();
      if (!ALLOWED_GENDERS.has(gender)) {
        return NextResponse.json(
          { error: "Please select a valid gender option." },
          { status: 400 }
        );
      }
      updates.gender = gender;
    } else {
      return NextResponse.json(
        { error: "Invalid gender value." },
        { status: 400 }
      );
    }
  }

  if ("occupation" in body) {
    if (body.occupation === null || body.occupation === "") {
      updates.occupation = null;
    } else if (typeof body.occupation === "string") {
      const occ = body.occupation.trim().replace(/\s+/g, " ");
      if (occ.length > 80) {
        return NextResponse.json(
          { error: "Occupation must be 80 characters or fewer." },
          { status: 400 }
        );
      }
      updates.occupation = occ;
    } else {
      return NextResponse.json(
        { error: "Invalid occupation value." },
        { status: 400 }
      );
    }
  }

  if ("institute" in body) {
    if (body.institute === null || body.institute === "") {
      updates.institute = null;
    } else if (typeof body.institute === "string") {
      const inst = body.institute.trim().replace(/\s+/g, " ");
      if (inst.length > 120) {
        return NextResponse.json(
          { error: "Institute / Organization must be 120 characters or fewer." },
          { status: 400 }
        );
      }
      updates.institute = inst;
    } else {
      return NextResponse.json(
        { error: "Invalid institute value." },
        { status: 400 }
      );
    }
  }

  if ("avatar_url" in body) {
    if (body.avatar_url === null || body.avatar_url === "") {
      updates.avatar_url = null;
    } else if (typeof body.avatar_url === "string") {
      const url = body.avatar_url.trim();
      if (!isAllowedAvatarUrl(url, user.id)) {
        return NextResponse.json(
          { error: "Avatar URL must point to your OrionCampus avatar upload." },
          { status: 400 }
        );
      }
      updates.avatar_url = url;
    } else {
      return NextResponse.json(
        { error: "Invalid avatar URL." },
        { status: 400 }
      );
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No editable profile fields were provided." },
      { status: 400 }
    );
  }

  // If phone_number is cleared, keep phone_country_code clean unless explicitly set.
  if (
    "phone_number" in updates &&
    updates.phone_number === null &&
    !("phone_country_code" in updates)
  ) {
    updates.phone_country_code = null;
  }

  const updateRes = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select(
      "id, full_name, email, phone_country_code, phone_number, date_of_birth, gender, occupation, institute, avatar_url, updated_at"
    )
    .single();

  if (updateRes.error) {
    if (
      updateRes.error.code === "42703" ||
      updateRes.error.message.includes("avatar_url") ||
      updateRes.error.message.includes("phone_country_code")
    ) {
      return NextResponse.json(
        {
          error:
            "Student profile columns are not installed yet. Run supabase/migrations/018_profiles_avatars_and_standard_course_names.sql in Supabase.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: updateRes.error.message || "Could not update profile." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    profile: {
      ...updateRes.data,
      email: user.email ?? updateRes.data.email ?? "",
    },
  });
}
