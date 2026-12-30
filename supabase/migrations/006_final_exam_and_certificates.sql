begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Exam Attempts Table (from 006)
-- ---------------------------------------------------------------------------

create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_slug text not null default 'complete-networking-mastery',
  score_percent int not null check (score_percent between 0 and 100),
  correct_count int not null,
  total_questions int not null,
  passed boolean not null default false,
  domain_breakdown jsonb not null default '{}'::jsonb,
  certificate_code text unique,
  completed_at timestamptz not null default now()
);

comment on table public.exam_attempts is 'Final exam submissions and issued certificate verification codes.';

create index if not exists idx_exam_attempts_user_id on public.exam_attempts (user_id, completed_at desc);
create index if not exists idx_exam_attempts_cert_code on public.exam_attempts (certificate_code) where certificate_code is not null;

grant select, insert, delete on public.exam_attempts to authenticated;

alter table public.exam_attempts enable row level security;

drop policy if exists "Users can view own exam attempts" on public.exam_attempts;
create policy "Users can view own exam attempts"
  on public.exam_attempts for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own exam attempts" on public.exam_attempts;
create policy "Users can insert own exam attempts"
  on public.exam_attempts for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Admins can view all exam attempts" on public.exam_attempts;
create policy "Admins can view all exam attempts"
  on public.exam_attempts for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can delete exam attempts" on public.exam_attempts;
create policy "Admins can delete exam attempts"
  on public.exam_attempts for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 2. Universal Exams Metadata Table (from 008)
-- ---------------------------------------------------------------------------

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  slug text unique not null,
  title text not null,
  exam_type text not null check (exam_type in ('class_final', 'course_final')),
  class_number int check (class_number is null or class_number between 1 and 12),
  sequence_order int not null,
  min_module_completion_pct int not null default 80 check (min_module_completion_pct between 0 and 100),
  pass_score_pct int not null default 70 check (pass_score_pct between 1 and 100),
  question_count int not null check (question_count > 0),
  time_limit_minutes int not null check (time_limit_minutes > 0),
  unlocks_certificate boolean not null default false,
  created_at timestamptz not null default now(),
  unique (course_id, sequence_order)
);

comment on table public.exams is 'Course-agnostic class final and course final exam definitions with unlock thresholds.';

create index if not exists idx_exams_course_seq
  on public.exams (course_id, sequence_order);

grant select on public.exams to anon, authenticated;
grant insert, update, delete on public.exams to authenticated;

alter table public.exams enable row level security;

drop policy if exists "Anyone can view exams of published courses" on public.exams;
create policy "Anyone can view exams of published courses"
  on public.exams for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.courses c
      where c.id = course_id
        and c.is_published = true
    )
  );

drop policy if exists "Admins have full access to exams" on public.exams;
create policy "Admins have full access to exams"
  on public.exams for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 3. Extend public.exam_attempts
-- ---------------------------------------------------------------------------

alter table public.exam_attempts
  add column if not exists exam_id uuid references public.exams(id) on delete set null;

alter table public.exam_attempts
  add column if not exists exam_slug text;

alter table public.exam_attempts
  add column if not exists course_id uuid references public.courses(id) on delete set null;

create index if not exists idx_exam_attempts_user_exam_slug
  on public.exam_attempts (user_id, exam_slug, completed_at desc);

create index if not exists idx_exam_attempts_course_id
  on public.exam_attempts (course_id);

-- ---------------------------------------------------------------------------
-- 4. Seed Networking Exam (1 Course Final Exam, unlocks certificate)
-- ---------------------------------------------------------------------------

insert into public.exams (
  course_id, slug, title, exam_type, class_number, sequence_order,
  min_module_completion_pct, pass_score_pct, question_count, time_limit_minutes, unlocks_certificate
)
select
  c.id, 'networking-final', 'Networking Mastery Final Exam', 'course_final', null, 1, 80, 75, 30, 45, true
from public.courses c
where c.slug = 'complete-networking-mastery'
on conflict (slug) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  exam_type = excluded.exam_type,
  class_number = excluded.class_number,
  sequence_order = excluded.sequence_order,
  min_module_completion_pct = excluded.min_module_completion_pct,
  pass_score_pct = excluded.pass_score_pct,
  question_count = excluded.question_count,
  time_limit_minutes = excluded.time_limit_minutes,
  unlocks_certificate = excluded.unlocks_certificate;

-- ---------------------------------------------------------------------------
-- 5. Seed Cybersecurity Exams (Class 1-4 Finals + Course Final Exam)
-- ---------------------------------------------------------------------------

insert into public.exams (
  course_id, slug, title, exam_type, class_number, sequence_order,
  min_module_completion_pct, pass_score_pct, question_count, time_limit_minutes, unlocks_certificate
)
select
  c.id, v.slug, v.title, v.exam_type, v.class_number, v.sequence_order,
  v.min_module_completion_pct, v.pass_score_pct, v.question_count, v.time_limit_minutes, v.unlocks_certificate
from public.courses c
cross join (
  values
    ('cybersecurity-class-1-final', 'Class 1 Final Exam: Jr. Security Analyst', 'class_final', 1, 1, 80, 70, 20, 30, false),
    ('cybersecurity-class-2-final', 'Class 2 Final Exam: Bug Bounty & SOC Analyst', 'class_final', 2, 2, 80, 70, 20, 30, false),
    ('cybersecurity-class-3-final', 'Class 3 Final Exam: Pentesting, Red Team & Cloud', 'class_final', 3, 3, 80, 70, 20, 30, false),
    ('cybersecurity-class-4-final', 'Class 4 Final Exam: Principal Researcher & Architect', 'class_final', 4, 4, 80, 70, 20, 30, false),
    ('cybersecurity-course-final', 'Cybersecurity Mastery Course Final Exam', 'course_final', null, 5, 80, 70, 30, 45, true)
) as v(
  slug, title, exam_type, class_number, sequence_order,
  min_module_completion_pct, pass_score_pct, question_count, time_limit_minutes, unlocks_certificate
)
where c.slug = 'complete-cybersecurity-mastery'
on conflict (slug) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  exam_type = excluded.exam_type,
  class_number = excluded.class_number,
  sequence_order = excluded.sequence_order,
  min_module_completion_pct = excluded.min_module_completion_pct,
  pass_score_pct = excluded.pass_score_pct,
  question_count = excluded.question_count,
  time_limit_minutes = excluded.time_limit_minutes,
  unlocks_certificate = excluded.unlocks_certificate;

-- ---------------------------------------------------------------------------
-- 6. Backfill Legacy Networking exam_attempts Rows
-- ---------------------------------------------------------------------------

update public.exam_attempts ea
set
  exam_id = e.id,
  exam_slug = e.slug,
  course_id = e.course_id
from public.exams e
where e.slug = 'networking-final'
  and ea.course_slug = 'complete-networking-mastery'
  and (ea.exam_id is null or ea.exam_slug is null or ea.course_id is null);

-- ---------------------------------------------------------------------------
-- 7. Public Certificate Verification RPC (Any Course)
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

  select
    ea.certificate_code,
    ea.score_percent,
    ea.completed_at,
    coalesce(nullif(trim(p.full_name), ''), 'OrionCampus Graduate') as student_name,
    coalesce(c_by_id.title, c_by_slug.title, 'OrionCampus Flagship Course') as course_title,
    coalesce(e.title, 'Course Final Exam') as exam_title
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