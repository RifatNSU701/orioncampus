-- OrionCampus Weighted Assessment System, Anti-Cheat Sessions, Retake Requests & Certificates Migration
-- Idempotent migration: safe to re-run (CREATE TABLE IF NOT EXISTS, ALTER TABLE ... ADD COLUMN IF NOT EXISTS,
-- DROP POLICY IF EXISTS before CREATE POLICY).
--
-- Grading weights:
--   Module Exams (45%)   : max_marks = 25, duration_minutes = 12, passing_percentage = 60
--   Lab Assessments (20%): max_marks = 15, duration_minutes = 15, passing_percentage = 60
--   Course Final (35%)   : max_marks = 35, duration_minutes = 45, passing_percentage = 60
-- Base attempt quota: 3 (1 initial attempt + 2 retakes) + sum(approved retake_requests.extra_attempts_granted).

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Assessment Definitions
-- ---------------------------------------------------------------------------

create table if not exists public.assessment_definitions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid references public.modules(id) on delete cascade,
  lab_id uuid references public.labs(id) on delete cascade,
  exam_id uuid references public.exams(id) on delete set null,
  slug text not null unique,
  title text not null,
  assessment_type text not null check (assessment_type in ('module_exam', 'lab_assessment', 'course_final')),
  max_marks integer not null check (max_marks > 0),
  passing_percentage integer not null default 60 check (passing_percentage between 1 and 100),
  duration_minutes integer not null check (duration_minutes > 0),
  max_base_attempts integer not null default 3 check (max_base_attempts >= 1),
  created_at timestamptz not null default now()
);

comment on table public.assessment_definitions is 'Definitions for weighted module exams (25 marks), lab assessments (15 marks), and course final exams (35 marks).';

create index if not exists idx_assessment_definitions_course_type
  on public.assessment_definitions (course_id, assessment_type);

create index if not exists idx_assessment_definitions_module_id
  on public.assessment_definitions (module_id);

create index if not exists idx_assessment_definitions_lab_id
  on public.assessment_definitions (lab_id);

create index if not exists idx_assessment_definitions_exam_id
  on public.assessment_definitions (exam_id);

grant select on public.assessment_definitions to anon, authenticated;

alter table public.assessment_definitions enable row level security;

drop policy if exists "Anyone can view assessment definitions" on public.assessment_definitions;
create policy "Anyone can view assessment definitions"
  on public.assessment_definitions for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins have full access to assessment definitions" on public.assessment_definitions;
create policy "Admins have full access to assessment definitions"
  on public.assessment_definitions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 2. Assessment Sets (Answer Keys — SERVICE ROLE ONLY)
-- ---------------------------------------------------------------------------

create table if not exists public.assessment_sets (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessment_definitions(id) on delete cascade,
  set_number integer not null check (set_number between 1 and 20),
  questions jsonb not null,
  created_at timestamptz not null default now(),
  unique (assessment_id, set_number)
);

comment on table public.assessment_sets is 'Randomized question sets including answer keys. Strictly restricted to service_role; zero anon/authenticated policies.';

create index if not exists idx_assessment_sets_assessment_set
  on public.assessment_sets (assessment_id, set_number);

-- CRITICAL SECURITY: No SELECT/INSERT/UPDATE/DELETE grants or policies for anon/authenticated.
-- Only server-side API routes using SUPABASE_SERVICE_ROLE_KEY may read answer keys.
revoke all on table public.assessment_sets from public, anon, authenticated;

alter table public.assessment_sets enable row level security;

drop policy if exists "Anyone can view assessment sets" on public.assessment_sets;
drop policy if exists "Users can view assessment sets" on public.assessment_sets;
drop policy if exists "Admins have full access to assessment sets" on public.assessment_sets;

-- ---------------------------------------------------------------------------
-- 3. Assessment Sessions (Student Attempts + Anti-Cheat Telemetry)
-- ---------------------------------------------------------------------------

create table if not exists public.assessment_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid not null references public.assessment_definitions(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  set_id uuid not null references public.assessment_sets(id) on delete restrict,
  set_number integer not null,
  attempt_number integer not null check (attempt_number >= 1),
  question_order jsonb not null,
  answers jsonb not null default '{}'::jsonb,
  grading_breakdown jsonb not null default '{}'::jsonb,
  score_marks numeric(6,2) not null default 0,
  max_marks integer not null check (max_marks > 0),
  percentage numeric(5,2) not null default 0,
  passed boolean not null default false,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'auto_submitted', 'expired', 'flagged')),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  violation_count integer not null default 0 check (violation_count >= 0),
  violations jsonb not null default '[]'::jsonb,
  admin_reviewed boolean not null default false,
  admin_notes text
);

comment on table public.assessment_sessions is 'Individual timed assessment attempts, grading breakdowns, and anti-cheat violation logs. Writes occur strictly via service_role.';

create index if not exists idx_assessment_sessions_user_assessment
  on public.assessment_sessions (user_id, assessment_id, attempt_number desc);

create index if not exists idx_assessment_sessions_course_user
  on public.assessment_sessions (course_id, user_id);

create index if not exists idx_assessment_sessions_status_expires
  on public.assessment_sessions (status, expires_at);

create index if not exists idx_assessment_sessions_set_id
  on public.assessment_sessions (set_id);

-- Students may only SELECT their own sessions; all writes go through server-side service_role routes.
revoke all on table public.assessment_sessions from public, anon, authenticated;
grant select on public.assessment_sessions to authenticated;

alter table public.assessment_sessions enable row level security;

drop policy if exists "Users can view own assessment sessions" on public.assessment_sessions;
create policy "Users can view own assessment sessions"
  on public.assessment_sessions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Admins can view all assessment sessions" on public.assessment_sessions;
create policy "Admins can view all assessment sessions"
  on public.assessment_sessions for select
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Retake Requests
-- ---------------------------------------------------------------------------

create table if not exists public.retake_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid not null references public.assessment_definitions(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  extra_attempts_granted integer not null default 0 check (extra_attempts_granted >= 0),
  admin_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.retake_requests is 'Student requests for extra attempts beyond the base attempt quota. Updates occur strictly via admin service_role routes.';

create index if not exists idx_retake_requests_user_assessment_status
  on public.retake_requests (user_id, assessment_id, status);

create index if not exists idx_retake_requests_status_created
  on public.retake_requests (status, created_at desc);

create index if not exists idx_retake_requests_course_id
  on public.retake_requests (course_id);

revoke all on table public.retake_requests from public, anon, authenticated;
grant select, insert on public.retake_requests to authenticated;

alter table public.retake_requests enable row level security;

drop policy if exists "Users can view own retake requests" on public.retake_requests;
create policy "Users can view own retake requests"
  on public.retake_requests for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own retake requests" on public.retake_requests;
create policy "Users can insert own retake requests"
  on public.retake_requests for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and extra_attempts_granted = 0
    and admin_note is null
    and reviewed_by is null
    and reviewed_at is null
  );

drop policy if exists "Admins can view all retake requests" on public.retake_requests;
create policy "Admins can view all retake requests"
  on public.retake_requests for select
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 5. Certificates Table (Create If Missing + Extend for Admin & Weighted Issuance)
-- ---------------------------------------------------------------------------

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  course_slug text not null,
  exam_attempt_id uuid references public.exam_attempts(id) on delete set null,
  certificate_code text not null unique,
  score_percent numeric(5,2),
  issued_at timestamptz not null default now(),
  issued_by_admin boolean not null default false,
  issued_by_admin_id uuid references auth.users(id) on delete set null,
  admin_issue_reason text,
  final_weighted_score numeric(5,2),
  unique (user_id, course_id)
);

comment on table public.certificates is 'Issued official course credentials from weighted assessments, legacy final exams, or explicit administrator issuance.';

-- Idempotent extensions in case public.certificates already existed in an environment
alter table public.certificates
  add column if not exists issued_by_admin boolean not null default false;

alter table public.certificates
  add column if not exists issued_by_admin_id uuid references auth.users(id) on delete set null;

alter table public.certificates
  add column if not exists admin_issue_reason text;

alter table public.certificates
  add column if not exists final_weighted_score numeric(5,2);

-- Drop NOT NULL constraint on exam_attempt_id if present so Admin can issue certificates
-- to students who have not sat for an exam.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'certificates'
      and column_name = 'exam_attempt_id'
      and is_nullable = 'NO'
  ) then
    execute 'alter table public.certificates alter column exam_attempt_id drop not null';
  end if;
end;
$$;

create index if not exists idx_certificates_user_id
  on public.certificates (user_id);

create index if not exists idx_certificates_course_id
  on public.certificates (course_id);

create index if not exists idx_certificates_code_upper
  on public.certificates (upper(trim(certificate_code)));

revoke all on table public.certificates from public, anon, authenticated;
grant select on public.certificates to authenticated;

alter table public.certificates enable row level security;

drop policy if exists "Users can view own certificates" on public.certificates;
create policy "Users can view own certificates"
  on public.certificates for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Admins have full access to certificates" on public.certificates;
create policy "Admins have full access to certificates"
  on public.certificates for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Backfill existing passed exam certificates into public.certificates safely
insert into public.certificates (
  user_id,
  course_id,
  course_slug,
  exam_attempt_id,
  certificate_code,
  score_percent,
  issued_at,
  issued_by_admin,
  final_weighted_score
)
select distinct on (ea.user_id, c.id)
  ea.user_id,
  c.id,
  c.slug,
  ea.id,
  ea.certificate_code,
  ea.score_percent,
  ea.completed_at,
  false,
  ea.score_percent
from public.exam_attempts ea
join public.profiles p on p.id = ea.user_id
join public.courses c
  on c.id = ea.course_id
  or (ea.course_id is null and c.slug = ea.course_slug)
where ea.passed = true
  and ea.certificate_code is not null
order by ea.user_id, c.id, ea.score_percent desc, ea.completed_at desc
on conflict (user_id, course_id) do nothing;

-- ---------------------------------------------------------------------------
-- 6. Upgrade Public Certificate Verification RPC (checks certificates first, then exam_attempts)
-- ---------------------------------------------------------------------------

create or replace function public.verify_certificate(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_clean_code text := upper(trim(coalesce(p_code, '')));
  v_row record;
begin
  if v_clean_code = '' then
    return jsonb_build_object('valid', false);
  end if;

  -- Check public.certificates first (weighted gradebook & admin-issued credentials)
  select
    cert.certificate_code,
    coalesce(cert.final_weighted_score, cert.score_percent, 0) as score_percent,
    cert.issued_at as completed_at,
    coalesce(nullif(trim(p.full_name), ''), 'OrionCampus Graduate') as student_name,
    coalesce(c.title, 'OrionCampus Program') as course_title,
    case
      when cert.issued_by_admin then 'Administrative Credential Issuance'
      else coalesce(e.title, 'Course Final Assessment')
    end as exam_title
  into v_row
  from public.certificates cert
  join public.profiles p on p.id = cert.user_id
  left join public.courses c on c.id = cert.course_id
  left join public.exam_attempts ea on ea.id = cert.exam_attempt_id
  left join public.exams e on e.id = ea.exam_id
  where upper(trim(cert.certificate_code)) = v_clean_code
  limit 1;

  if found then
    return jsonb_build_object(
      'valid', true,
      'student_name', v_row.student_name,
      'course_title', v_row.course_title,
      'exam_title', v_row.exam_title,
      'score_percent', v_row.score_percent,
      'issued_at', v_row.completed_at,
      'certificate_code', v_row.certificate_code
    );
  end if;

  -- Legacy fallback for exam_attempts not yet mirrored into public.certificates
  select
    ea.certificate_code,
    ea.score_percent,
    ea.completed_at,
    coalesce(nullif(trim(p.full_name), ''), 'OrionCampus Graduate') as student_name,
    coalesce(c_by_id.title, c_by_slug.title, 'OrionCampus Program') as course_title,
    coalesce(e.title, 'Course Final Assessment') as exam_title
  into v_row
  from public.exam_attempts ea
  join public.profiles p on p.id = ea.user_id
  left join public.courses c_by_id on c_by_id.id = ea.course_id
  left join public.courses c_by_slug on c_by_slug.slug = ea.course_slug
  left join public.exams e on e.id = ea.exam_id
  where ea.passed = true
    and ea.certificate_code is not null
    and upper(trim(ea.certificate_code)) = v_clean_code
  order by ea.score_percent desc, ea.completed_at desc
  limit 1;

  if not found then
    return jsonb_build_object('valid', false);
  end if;

  return jsonb_build_object(
    'valid', true,
    'student_name', v_row.student_name,
    'course_title', v_row.course_title,
    'exam_title', v_row.exam_title,
    'score_percent', v_row.score_percent,
    'issued_at', v_row.completed_at,
    'certificate_code', v_row.certificate_code
  );
end;
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

commit;
