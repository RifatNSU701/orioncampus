-- OrionCampus Profiles, Avatars Storage Bucket & Standardized Course Names Migration
-- Idempotent migration: safe to re-run (uses ADD COLUMN IF NOT EXISTS, DROP POLICY IF EXISTS, ON CONFLICT ... DO UPDATE).
-- 1. Standardizes the 3 flagship course titles (preserving all existing slugs/URLs/exam links).
-- 2. Extends public.profiles with full student profile fields + auto updated_at + RLS hardening.
-- 3. Creates the public Supabase Storage bucket 'avatars' (5 MB max, JPEG/PNG only) with strict folder RLS.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Standardize Flagship Course Titles (Slugs Unchanged)
-- ---------------------------------------------------------------------------

update public.courses
set title = 'Computer Networking'
where slug = 'complete-networking-mastery';

update public.courses
set title = 'Cybersecurity'
where slug = 'complete-cybersecurity-mastery';

update public.courses
set title = 'Information System Analysis and Design'
where slug = 'complete-isad-mastery';

-- ---------------------------------------------------------------------------
-- 2. Extend public.profiles with Student Profile Fields
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists phone_country_code text,
  add column if not exists phone_number text,
  add column if not exists date_of_birth date,
  add column if not exists gender text,
  add column if not exists occupation text,
  add column if not exists institute text,
  add column if not exists avatar_url text,
  add column if not exists updated_at timestamptz default now();

-- Backfill updated_at for existing rows created before this column existed
update public.profiles
set updated_at = coalesce(updated_at, last_active_at, created_at, now())
where updated_at is null;

-- Auto-maintain updated_at on profile updates
create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.set_profiles_updated_at() from public, anon, authenticated;

drop trigger if exists trg_set_profiles_updated_at on public.profiles;
create trigger trg_set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_profiles_updated_at();

-- Re-assert privilege escalation guard (prevents non-admins changing id, created_at, role, or status)
create or replace function public.protect_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if new.id is distinct from old.id then
      raise exception 'Not authorized to change profile id.';
    end if;
    if new.created_at is distinct from old.created_at then
      raise exception 'Not authorized to change profile creation timestamp.';
    end if;
    if new.role is distinct from old.role then
      raise exception 'Not authorized to change profile role.';
    end if;
    if new.status is distinct from old.status then
      raise exception 'Not authorized to change profile status.';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.protect_profile_privileged_fields() from public, anon, authenticated;

drop trigger if exists trg_protect_profile_privileged_fields on public.profiles;
create trigger trg_protect_profile_privileged_fields
  before update on public.profiles
  for each row execute function public.protect_profile_privileged_fields();

-- Ensure grants and idempotent RLS policies on public.profiles
grant select, update on public.profiles to authenticated;
alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Admins have full access to profiles" on public.profiles;
create policy "Admins have full access to profiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 3. Supabase Storage Bucket: 'avatars' (5 MB max, JPEG & PNG only)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Idempotent RLS policies on storage.objects for bucket 'avatars'
drop policy if exists "Public read access for avatars" on storage.objects;
create policy "Public read access for avatars"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload own avatar" on storage.objects;
create policy "Users can upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own avatar" on storage.objects;
create policy "Users can update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own avatar" on storage.objects;
create policy "Users can delete own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Admins can manage all avatars" on storage.objects;
create policy "Admins can manage all avatars"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'avatars'
    and public.is_admin()
  )
  with check (
    bucket_id = 'avatars'
    and public.is_admin()
  );

commit;
