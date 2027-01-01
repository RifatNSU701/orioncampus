-- OrionCampus Course Enrollments, Reviews/Complaints & Pre-Final Evaluations Migration
-- Idempotent migration: safe to re-run (uses CREATE TABLE IF NOT EXISTS, DROP TRIGGER/POLICY IF EXISTS, ON CONFLICT).
-- 1. public.course_enrollments (with automatic backfill from existing lesson progress & exam attempts)
-- 2. public.course_reviews (student reviews & complaints with public review reads and admin triage)
-- 3. public.course_evaluations (mandatory pre-final course evaluations, one per user per course)

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- Shared Helper Trigger Functions
-- ---------------------------------------------------------------------------

create or replace function public.set_row_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.protect_course_review_admin_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if new.user_id is distinct from old.user_id then
      raise exception 'Not authorized to change review owner.';
    end if;
    if new.course_id is distinct from old.course_id then
      raise exception 'Not authorized to change review course.';
    end if;
    if new.created_at is distinct from old.created_at then
      raise exception 'Not authorized to change review creation timestamp.';
    end if;
    if new.admin_status is distinct from old.admin_status then
      raise exception 'Not authorized to change review admin status.';
    end if;
    if new.admin_note is distinct from old.admin_note then
      raise exception 'Not authorized to change review admin note.';
    end if;
  end if;

  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Course Enrollments
-- ---------------------------------------------------------------------------

create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status text not null default 'enrolled' check (status in ('enrolled', 'completed', 'dropped')),
  enrolled_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

comment on table public.course_enrollments is 'Tracks student enrollment lifecycle per flagship course.';

create index if not exists idx_course_enrollments_user_status
  on public.course_enrollments (user_id, status);

create index if not exists idx_course_enrollments_course_id
  on public.course_enrollments (course_id);

drop trigger if exists trg_set_course_enrollments_updated_at on public.course_enrollments;
create trigger trg_set_course_enrollments_updated_at
  before update on public.course_enrollments
  for each row execute function public.set_row_updated_at();

-- Backfill enrollments for users who already have lesson progress in a course
insert into public.course_enrollments (user_id, course_id, status, enrolled_at, updated_at)
select
  ulp.user_id,
  m.course_id,
  'enrolled',
  min(ulp.completed_at),
  now()
from public.user_lesson_progress ulp
join public.lessons l on l.id = ulp.lesson_id
join public.modules m on m.id = l.module_id
join public.profiles p on p.id = ulp.user_id
join public.courses c on c.id = m.course_id
group by ulp.user_id, m.course_id
on conflict (user_id, course_id) do nothing;

-- Backfill enrollments for users who already have exam attempts in a course
insert into public.course_enrollments (user_id, course_id, status, enrolled_at, updated_at)
select
  ea.user_id,
  c.id,
  case
    when bool_or(ea.passed and ea.certificate_code is not null) then 'completed'
    else 'enrolled'
  end,
  min(ea.completed_at),
  now()
from public.exam_attempts ea
join public.profiles p on p.id = ea.user_id
join public.courses c
  on c.id = ea.course_id
  or (ea.course_id is null and c.slug = ea.course_slug)
group by ea.user_id, c.id
on conflict (user_id, course_id) do update set
  status = 'completed',
  updated_at = now()
where excluded.status = 'completed'
  and public.course_enrollments.status = 'enrolled';

-- ---------------------------------------------------------------------------
-- 2. Course Reviews & Complaints
-- ---------------------------------------------------------------------------

create table if not exists public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  feedback_type text not null default 'review' check (feedback_type in ('review', 'complaint')),
  title text,
  comment text not null,
  admin_status text not null default 'open' check (admin_status in ('open', 'reviewed', 'resolved')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.course_reviews is 'Student course reviews (public when feedback_type = review) and complaints (private to owner and admins).';
comment on column public.course_reviews.admin_note is 'Internal triage note; never expose in public review queries.';

create index if not exists idx_course_reviews_course_type_created
  on public.course_reviews (course_id, feedback_type, created_at desc);

create index if not exists idx_course_reviews_user_course
  on public.course_reviews (user_id, course_id);

create index if not exists idx_course_reviews_admin_status
  on public.course_reviews (admin_status, created_at desc);

drop trigger if exists trg_set_course_reviews_updated_at on public.course_reviews;
create trigger trg_set_course_reviews_updated_at
  before update on public.course_reviews
  for each row execute function public.set_row_updated_at();

drop trigger if exists trg_protect_course_review_admin_fields on public.course_reviews;
create trigger trg_protect_course_review_admin_fields
  before update on public.course_reviews
  for each row execute function public.protect_course_review_admin_fields();

-- ---------------------------------------------------------------------------
-- 3. Mandatory Pre-Final Course Evaluations
-- ---------------------------------------------------------------------------

create table if not exists public.course_evaluations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  clarity_rating int not null check (clarity_rating between 1 and 5),
  labs_rating int not null check (labs_rating between 1 and 5),
  structure_rating int not null check (structure_rating between 1 and 5),
  overall_rating int not null check (overall_rating between 1 and 5),
  strengths text,
  improvements text,
  submitted_at timestamptz not null default now(),
  unique (user_id, course_id)
);

comment on table public.course_evaluations is 'Mandatory course evaluation submitted once per student per course before unlocking the Course Final Exam.';

create index if not exists idx_course_evaluations_course_submitted
  on public.course_evaluations (course_id, submitted_at desc);

create index if not exists idx_course_evaluations_user_id
  on public.course_evaluations (user_id);

-- ---------------------------------------------------------------------------
-- 4. Grants & Row Level Security (RLS)
-- ---------------------------------------------------------------------------

-- Grants
grant select, insert, update, delete on public.course_enrollments to authenticated;

grant select on public.course_reviews to anon, authenticated;
grant insert, update, delete on public.course_reviews to authenticated;

grant select, insert, update, delete on public.course_evaluations to authenticated;

-- Enable RLS
alter table public.course_enrollments enable row level security;
alter table public.course_reviews enable row level security;
alter table public.course_evaluations enable row level security;

-- course_enrollments policies
drop policy if exists "Users can view own enrollments" on public.course_enrollments;
create policy "Users can view own enrollments"
  on public.course_enrollments for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own enrollments" on public.course_enrollments;
create policy "Users can insert own enrollments"
  on public.course_enrollments for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own enrollments" on public.course_enrollments;
create policy "Users can update own enrollments"
  on public.course_enrollments for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins have full access to enrollments" on public.course_enrollments;
create policy "Admins have full access to enrollments"
  on public.course_enrollments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- course_reviews policies
drop policy if exists "Anyone can view published course reviews" on public.course_reviews;
create policy "Anyone can view published course reviews"
  on public.course_reviews for select
  to anon, authenticated
  using (feedback_type = 'review');

drop policy if exists "Users can view own reviews and complaints" on public.course_reviews;
create policy "Users can view own reviews and complaints"
  on public.course_reviews for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own reviews and complaints" on public.course_reviews;
create policy "Users can insert own reviews and complaints"
  on public.course_reviews for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and admin_status = 'open'
    and admin_note is null
  );

drop policy if exists "Users can update own reviews and complaints" on public.course_reviews;
create policy "Users can update own reviews and complaints"
  on public.course_reviews for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins have full access to course reviews" on public.course_reviews;
create policy "Admins have full access to course reviews"
  on public.course_reviews for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- course_evaluations policies
drop policy if exists "Users can view own course evaluations" on public.course_evaluations;
create policy "Users can view own course evaluations"
  on public.course_evaluations for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own course evaluations" on public.course_evaluations;
create policy "Users can insert own course evaluations"
  on public.course_evaluations for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own course evaluations" on public.course_evaluations;
create policy "Users can update own course evaluations"
  on public.course_evaluations for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins have full access to course evaluations" on public.course_evaluations;
create policy "Admins have full access to course evaluations"
  on public.course_evaluations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

commit;
