import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const updates: Record<string, string | null> = {};

  if ("full_name" in body) {
    if (typeof body.full_name !== "string") {
      return NextResponse.json(
        { error: "Full name must be text." },
        { status: 400 }
      );
    }
    const clean = body.full_name.trim().replace(/\s+/g, " ");
    if (clean.length < 2 || clean.length > 120) {
      return NextResponse.json(
        { error: "Full name must be between 2 and 120 characters." },
        { status: 400 }
      );
    }
    updates.full_name = clean;
  }

  if ("phone_country_code" in body) {
    if (body.phone_country_code === null || body.phone_country_code === "") {
      updates.phone_country_code = null;
    } else if (typeof body.phone_country_code === "string") {
      const code = body.phone_country_code.trim();
      if (!DIAL_CODE_RE.test(code)) {
        return NextResponse.json(
          { error: "Invalid country dial code." },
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
          { error: "Date of birth must be a valid date not in the future." },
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
          { error: "Invalid gender value." },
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

  // Admins may clear a student's avatar photo; arbitrary third-party URLs are rejected.
  const clearingAvatar =
    body.avatar_url === null ||
    body.avatar_url === "" ||
    body.remove_avatar === true;
  if ("avatar_url" in body || body.remove_avatar === true) {
    if (clearingAvatar) {
      updates.avatar_url = null;
    } else {
      return NextResponse.json(
        { error: "Admins can only clear a student's profile photo." },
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

  if (
    "phone_number" in updates &&
    updates.phone_number === null &&
    !("phone_country_code" in updates)
  ) {
    updates.phone_country_code = null;
  }

  const supabaseAdmin = createAdminClient();
  const { data: targetProfile, error: lookupError } = await supabaseAdmin
    .from("profiles")
    .select("id, email, full_name")
    .eq("id", id)
    .maybeSingle();

  if (lookupError) {
    return NextResponse.json(
      { error: "Could not look up the selected student." },
      { status: 500 }
    );
  }
  if (!targetProfile) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  if (clearingAvatar) {
    await supabaseAdmin.storage.from("avatars").remove([`${id}/avatar.jpg`]);
  }

  const { data: updatedProfile, error: updateError } = await supabaseAdmin
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .select(
      "id, email, full_name, phone_country_code, phone_number, date_of_birth, gender, occupation, institute, avatar_url, updated_at"
    )
    .single();

  if (updateError) {
    if (
      updateError.code === "42703" ||
      updateError.message.includes("avatar_url") ||
      updateError.message.includes("phone_country_code")
    ) {
      return NextResponse.json(
        {
          error:
            "Extended profile columns are missing. Run supabase/migrations/018_profiles_avatars_and_standard_course_names.sql in Supabase.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: updateError.message || "Could not update student profile." },
      { status: 500 }
    );
  }

  const updatedFields = Object.keys(updates);
  const action =
    updatedFields.length === 1 && updatedFields[0] === "avatar_url"
      ? "remove_student_avatar"
      : "update_student_profile";

  const { error: auditError } = await supabaseAdmin
    .from("admin_audit_logs")
    .insert({
      admin_id: auth.admin.id,
      target_user_id: id,
      action,
      details: {
        target_email: targetProfile.email,
        target_name: updatedProfile.full_name ?? targetProfile.full_name,
        updated_fields: updatedFields,
        reason: `Updated fields: ${updatedFields.join(", ")}`,
      },
    });

  return NextResponse.json({
    success: true,
    profile: updatedProfile,
    warning: auditError
      ? "Profile updated, but the audit log could not be recorded."
      : undefined,
  });
}
