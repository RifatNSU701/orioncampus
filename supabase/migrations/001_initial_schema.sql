-- OrionCampus Initial Schema Migration
-- Production PostgreSQL + Supabase Auth + Strict Row Level Security

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Profiles
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  course_completed_at timestamptz
);

comment on table public.profiles is 'User profile records linked to Supabase Auth users.';

-- ---------------------------------------------------------------------------
-- 2. Auth Trigger: Auto-create Profile on Sign Up
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 3. Security-Definer Admin Check Helper
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- Guard against students escalating their own role, status, or immutable identity fields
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

-- ---------------------------------------------------------------------------
-- 4. Academic Sectors & Seed Data
-- ---------------------------------------------------------------------------

create table if not exists public.sectors (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text not null,
  status text not null default 'coming_soon' check (status in ('active', 'coming_soon')),
  display_order int not null default 0
);

insert into public.sectors (slug, title, subtitle, status, display_order)
values
  (
    'networking',
    'Networking',
    'How devices connect, address each other, and move data reliably across local networks and the internet.',
    'active',
    1
  ),
  (
    'cybersecurity',
    'Cybersecurity',
    'Protecting systems, networks, and data through clear defensive foundations and safe hands-on practice.',
    'coming_soon',
    2
  ),
  (
    'physics',
    'Physics',
    'Core ideas behind motion, energy, waves, and electricity explained step by step.',
    'coming_soon',
    3
  ),
  (
    'mechanics',
    'Mechanics',
    'Understanding forces, structures, and how everyday machines behave under load.',
    'coming_soon',
    4
  ),
  (
    'chemistry',
    'Chemistry',
    'Atoms, bonding, reactions, and lab fundamentals presented in plain language.',
    'coming_soon',
    5
  ),
  (
    'biology',
    'Biology',
    'Cells, genetics, and living systems organized into one clear study path.',
    'coming_soon',
    6
  )
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  status = excluded.status,
  display_order = excluded.display_order;

-- ---------------------------------------------------------------------------
-- 5. Courses (One Flagship Zero-to-Advanced Course per Sector)
-- ---------------------------------------------------------------------------

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  sector_id uuid unique not null references public.sectors(id) on delete cascade,
  slug text unique not null,
  title text not null,
  description text not null,
  level_range text not null default 'Zero to Advanced',
  is_published boolean not null default true
);

-- ---------------------------------------------------------------------------
-- 6. Modules
-- ---------------------------------------------------------------------------

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  phase_title text not null,
  module_number int not null,
  title text not null,
  summary text not null,
  estimated_minutes int not null default 45,
  unique (course_id, module_number)
);

-- ---------------------------------------------------------------------------
-- 7. Lessons
-- ---------------------------------------------------------------------------

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  slug text unique not null,
  title text not null,
  content_markdown text not null,
  key_takeaways jsonb not null default '[]'::jsonb,
  order_index int not null default 1
);

-- ---------------------------------------------------------------------------
-- 8. Labs & Safe Public View
-- ---------------------------------------------------------------------------

create table if not exists public.labs (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  slug text unique not null,
  title text not null,
  lab_type text not null check (lab_type in ('subnetting', 'packet_flow', 'cli_terminal', 'quiz', 'ctf')),
  instructions_markdown text not null,
  config jsonb not null default '{}'::jsonb,
  flag_sha256 text
);

comment on column public.labs.flag_sha256 is 'SHA-256 hex digest of challenge flag. Never exposed in student-facing views.';

-- Safe view excluding flag_sha256 (runs as view owner so students can read non-sensitive lab columns
-- while direct SELECT on public.labs remains revoked for anon and authenticated roles).
create or replace view public.labs_public
with (security_invoker = false) as
select
  l.id,
  l.module_id,
  l.slug,
  l.title,
  l.lab_type,
  l.instructions_markdown,
  l.config
from public.labs l
join public.modules m on m.id = l.module_id
join public.courses c on c.id = m.course_id
where c.is_published = true or public.is_admin();

-- ---------------------------------------------------------------------------
-- 9. Searchable Topic Library & Read Tracking
-- ---------------------------------------------------------------------------

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  sector_id uuid not null references public.sectors(id) on delete cascade,
  slug text unique not null,
  title text not null,
  summary text not null,
  content_markdown text not null,
  tags text[] not null default '{}',
  read_count int not null default 0,
  related_lesson_id uuid references public.lessons(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.topic_reads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  unique (user_id, topic_id)
);

-- ---------------------------------------------------------------------------
-- 10. Progress & Admin Audit Tables
-- ---------------------------------------------------------------------------

create table if not exists public.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.user_lab_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lab_id uuid not null references public.labs(id) on delete cascade,
  passed boolean not null default false,
  score int not null default 0,
  attempts_count int not null default 1 check (attempts_count >= 1),
  last_attempted_at timestamptz not null default now(),
  unique (user_id, lab_id)
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  target_user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpful Indexes
-- ---------------------------------------------------------------------------

create index if not exists idx_sectors_display_order on public.sectors (display_order);
create index if not exists idx_modules_course_id on public.modules (course_id, module_number);
create index if not exists idx_lessons_module_id on public.lessons (module_id, order_index);
create index if not exists idx_labs_module_id on public.labs (module_id);
create index if not exists idx_topics_sector_id on public.topics (sector_id);
create index if not exists idx_topics_tags_gin on public.topics using gin (tags);
create index if not exists idx_topic_reads_user_id on public.topic_reads (user_id, last_read_at desc);
create index if not exists idx_user_lesson_progress_user_id on public.user_lesson_progress (user_id);
create index if not exists idx_user_lab_attempts_user_id on public.user_lab_attempts (user_id);
create index if not exists idx_admin_audit_logs_created_at on public.admin_audit_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- RPC Functions
-- ---------------------------------------------------------------------------

-- Verify a CTF/CLI challenge flag without ever returning flag_sha256
create or replace function public.verify_challenge_flag(
  p_lab_id uuid,
  p_submitted_flag text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid := auth.uid();
  v_expected_hash text;
  v_submitted_hash text;
  v_matched boolean := false;
begin
  if v_user_id is null then
    raise exception 'Authentication required to verify challenge flags.';
  end if;

  select l.flag_sha256
    into v_expected_hash
  from public.labs l
  join public.modules m on m.id = l.module_id
  join public.courses c on c.id = m.course_id
  where l.id = p_lab_id
    and (c.is_published = true or public.is_admin());

  if not found then
    return false;
  end if;

  if v_expected_hash is not null and p_submitted_flag is not null and trim(p_submitted_flag) <> '' then
    v_submitted_hash := encode(digest(convert_to(trim(p_submitted_flag), 'UTF8'), 'sha256'), 'hex');
    v_matched := lower(v_submitted_hash) = lower(trim(v_expected_hash));
  else
    v_matched := false;
  end if;

  insert into public.user_lab_attempts (
    user_id,
    lab_id,
    passed,
    score,
    attempts_count,
    last_attempted_at
  )
  values (
    v_user_id,
    p_lab_id,
    v_matched,
    case when v_matched then 100 else 0 end,
    1,
    now()
  )
  on conflict (user_id, lab_id) do update set
    passed = public.user_lab_attempts.passed or excluded.passed,
    score = greatest(public.user_lab_attempts.score, excluded.score),
    attempts_count = public.user_lab_attempts.attempts_count + 1,
    last_attempted_at = now();

  update public.profiles
     set last_active_at = now()
   where id = v_user_id;

  return v_matched;
end;
$$;

revoke all on function public.verify_challenge_flag(uuid, text) from public, anon;
grant execute on function public.verify_challenge_flag(uuid, text) to authenticated;

-- Increment topic read count and track per-user reading history
create or replace function public.record_topic_read(
  p_topic_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  update public.topics
     set read_count = read_count + 1
   where id = p_topic_id;

  if not found then
    return;
  end if;

  if v_user_id is not null then
    insert into public.topic_reads (user_id, topic_id, last_read_at)
    values (v_user_id, p_topic_id, now())
    on conflict (user_id, topic_id) do update set
      last_read_at = now();

    update public.profiles
       set last_active_at = now()
     where id = v_user_id;
  end if;
end;
$$;

revoke all on function public.record_topic_read(uuid) from public;
grant execute on function public.record_topic_read(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 11. Grants & Row Level Security (RLS)
-- ---------------------------------------------------------------------------

-- Explicitly block direct student/anon SELECT on public.labs so flag_sha256 is never exposed.
-- Student-facing queries must read from public.labs_public; admin operations on flag_sha256
-- should execute through the server-side service role client.
revoke all on table public.labs from anon, authenticated;
grant select on public.labs_public to anon, authenticated;

-- Read grants on public curriculum and topic tables
grant select on public.sectors to anon, authenticated;
grant select on public.courses to anon, authenticated;
grant select on public.modules to anon, authenticated;
grant select on public.lessons to anon, authenticated;
grant select on public.topics to anon, authenticated;

-- Authenticated user grants (scoped by RLS below)
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_lesson_progress to authenticated;
grant select, insert, update, delete on public.user_lab_attempts to authenticated;
grant select, insert, update, delete on public.topic_reads to authenticated;
grant select, insert, update, delete on public.admin_audit_logs to authenticated;

-- Admin write grants on curriculum and topic tables (scoped by is_admin() RLS below)
grant insert, update, delete on public.sectors to authenticated;
grant insert, update, delete on public.courses to authenticated;
grant insert, update, delete on public.modules to authenticated;
grant insert, update, delete on public.lessons to authenticated;
grant insert, update, delete on public.topics to authenticated;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.sectors enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.labs enable row level security;
alter table public.topics enable row level security;
alter table public.topic_reads enable row level security;
alter table public.user_lesson_progress enable row level security;
alter table public.user_lab_attempts enable row level security;
alter table public.admin_audit_logs enable row level security;

-- profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Admins have full access to profiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- sectors policies
create policy "Anyone can view sectors"
  on public.sectors for select
  to anon, authenticated
  using (true);

create policy "Admins have full access to sectors"
  on public.sectors for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- courses policies
create policy "Anyone can view published courses"
  on public.courses for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins have full access to courses"
  on public.courses for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- modules policies
create policy "Anyone can view modules of published courses"
  on public.modules for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.courses c
      where c.id = course_id
        and c.is_published = true
    )
  );

create policy "Admins have full access to modules"
  on public.modules for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- lessons policies
create policy "Anyone can view lessons of published courses"
  on public.lessons for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.modules m
      join public.courses c on c.id = m.course_id
      where m.id = module_id
        and c.is_published = true
    )
  );

create policy "Admins have full access to lessons"
  on public.lessons for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- labs policies (table grants revoked for anon/authenticated; admin policy protects direct/role access)
create policy "Admins have full access to labs"
  on public.labs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- topics policies
create policy "Anyone can view topics"
  on public.topics for select
  to anon, authenticated
  using (true);

create policy "Admins have full access to topics"
  on public.topics for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- topic_reads policies
create policy "Users can view own topic reads"
  on public.topic_reads for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own topic reads"
  on public.topic_reads for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own topic reads"
  on public.topic_reads for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own topic reads"
  on public.topic_reads for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins have full access to topic reads"
  on public.topic_reads for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- user_lesson_progress policies
create policy "Users can view own lesson progress"
  on public.user_lesson_progress for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own lesson progress"
  on public.user_lesson_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own lesson progress"
  on public.user_lesson_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own lesson progress"
  on public.user_lesson_progress for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins have full access to lesson progress"
  on public.user_lesson_progress for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- user_lab_attempts policies
create policy "Users can view own lab attempts"
  on public.user_lab_attempts for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own lab attempts"
  on public.user_lab_attempts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own lab attempts"
  on public.user_lab_attempts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own lab attempts"
  on public.user_lab_attempts for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins have full access to lab attempts"
  on public.user_lab_attempts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- admin_audit_logs policies
create policy "Admins have full access to admin audit logs"
  on public.admin_audit_logs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
