-- OrionCampus Final Exam & Verifiable Certificates Migration
-- Idempotent migration: safe to re-run.

begin;

-- ---------------------------------------------------------------------------
-- 1. Exam Attempts Table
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

-- ---------------------------------------------------------------------------
-- 2. Grants & Row Level Security (RLS)
-- ---------------------------------------------------------------------------

grant select, insert on public.exam_attempts to authenticated;
grant delete on public.exam_attempts to authenticated;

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
-- 3. Public Certificate Verification RPC (Never exposes email or internal IDs)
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
    coalesce(c.title, 'Complete Networking Mastery: Zero to Advanced') as course_title
  into v_row
  from public.exam_attempts ea
  join public.profiles p on p.id = ea.user_id
  left join public.courses c on c.slug = ea.course_slug
  where ea.passed = true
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
    'score_percent', v_row.score_percent,
    'issued_at', v_row.completed_at,
    'certificate_code', v_row.certificate_code
  );
end;
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

commit;
