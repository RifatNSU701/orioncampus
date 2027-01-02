-- OrionCampus Student Communication, Course Broadcast Rooms & Direct Chat Migration
-- Idempotent migration: safe to re-run (uses CREATE TABLE IF NOT EXISTS, CREATE UNIQUE INDEX IF NOT EXISTS,
-- DROP POLICY/TRIGGER IF EXISTS, ON CONFLICT ... DO UPDATE / DO NOTHING).
-- 1. public.chat_rooms (course_broadcast, direct_message, admin_custom_group)
-- 2. public.chat_room_members
-- 3. public.chat_messages
-- 4. Supabase Storage bucket 'chat-attachments' (5 MB max, JPEG/PNG/WebP/PDF) with folder RLS
-- 5. RLS helper public.can_access_chat_room(uuid), SELECT policies, admin policies & Realtime publication
-- 6. Auto-seeded course_broadcast room for every course currently in public.courses

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Chat Rooms
-- ---------------------------------------------------------------------------

create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  room_type text not null check (room_type in ('course_broadcast', 'direct_message', 'admin_custom_group')),
  course_id uuid references public.courses(id) on delete cascade,
  title text not null,
  description text,
  dm_pair_key text unique,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.chat_rooms is 'Rooms for course-wide announcements/discussions, 1-to-1 direct messages, and admin-created student groups.';
comment on column public.chat_rooms.dm_pair_key is 'Canonical sorted <uuid1>:<uuid2> key preventing duplicate 1-to-1 DM rooms.';

create unique index if not exists idx_chat_rooms_unique_course_broadcast
  on public.chat_rooms (course_id)
  where (room_type = 'course_broadcast');

create index if not exists idx_chat_rooms_type_updated
  on public.chat_rooms (room_type, updated_at desc);

create index if not exists idx_chat_rooms_course_id
  on public.chat_rooms (course_id);

-- Reuse shared updated_at trigger function created in migration 019
drop trigger if exists trg_set_chat_rooms_updated_at on public.chat_rooms;
create trigger trg_set_chat_rooms_updated_at
  before update on public.chat_rooms
  for each row execute function public.set_row_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Chat Room Members
-- ---------------------------------------------------------------------------

create table if not exists public.chat_room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'admin')),
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

comment on table public.chat_room_members is 'Explicit membership records for direct message threads and custom group rooms.';

create index if not exists idx_chat_room_members_user_id
  on public.chat_room_members (user_id);

create index if not exists idx_chat_room_members_room_id
  on public.chat_room_members (room_id);

-- ---------------------------------------------------------------------------
-- 3. Chat Messages
-- ---------------------------------------------------------------------------

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text,
  attachment_url text,
  attachment_name text,
  attachment_type text check (attachment_type in ('image', 'pdf')),
  attachment_size_bytes integer check (attachment_size_bytes is null or attachment_size_bytes <= 5242880),
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.chat_messages is 'Persistent chat messages with optional image or PDF attachments (max 5 MB).';

create index if not exists idx_chat_messages_room_created
  on public.chat_messages (room_id, created_at desc);

create index if not exists idx_chat_messages_sender_id
  on public.chat_messages (sender_id);

-- ---------------------------------------------------------------------------
-- 4. Supabase Storage Bucket: 'chat-attachments' (5 MB max, JPEG/PNG/WebP/PDF)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'chat-attachments',
  'chat-attachments',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated users can read chat attachments" on storage.objects;
create policy "Authenticated users can read chat attachments"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'chat-attachments');

drop policy if exists "Users can upload own chat attachments" on storage.objects;
create policy "Users can upload own chat attachments"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own chat attachments" on storage.objects;
create policy "Users can update own chat attachments"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own chat attachments" on storage.objects;
create policy "Users can delete own chat attachments"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Admins can manage all chat attachments" on storage.objects;
create policy "Admins can manage all chat attachments"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and public.is_admin()
  )
  with check (
    bucket_id = 'chat-attachments'
    and public.is_admin()
  );

-- ---------------------------------------------------------------------------
-- 5. RLS Helper, Grants, Policies & Realtime Publication
-- ---------------------------------------------------------------------------

create or replace function public.can_access_chat_room(target_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      public.is_admin()
      or exists (
        select 1
        from public.chat_room_members m
        where m.room_id = target_room_id
          and m.user_id = auth.uid()
      )
      or exists (
        select 1
        from public.chat_rooms r
        join public.course_enrollments e
          on e.course_id = r.course_id
         and e.user_id = auth.uid()
         and e.status in ('enrolled', 'completed')
        where r.id = target_room_id
          and r.room_type = 'course_broadcast'
      )
    );
$$;

revoke all on function public.can_access_chat_room(uuid) from public, anon;
grant execute on function public.can_access_chat_room(uuid) to authenticated;

-- Grants (writes go through server-side routes or authenticated admins via RLS)
grant select, insert, update, delete on public.chat_rooms to authenticated;
grant select, insert, update, delete on public.chat_room_members to authenticated;
grant select, insert, update, delete on public.chat_messages to authenticated;

alter table public.chat_rooms enable row level security;
alter table public.chat_room_members enable row level security;
alter table public.chat_messages enable row level security;

-- chat_rooms policies
drop policy if exists "Users can view accessible chat rooms" on public.chat_rooms;
create policy "Users can view accessible chat rooms"
  on public.chat_rooms for select
  to authenticated
  using (public.can_access_chat_room(id));

drop policy if exists "Admins have full access to chat rooms" on public.chat_rooms;
create policy "Admins have full access to chat rooms"
  on public.chat_rooms for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- chat_room_members policies
drop policy if exists "Users can view members of accessible chat rooms" on public.chat_room_members;
create policy "Users can view members of accessible chat rooms"
  on public.chat_room_members for select
  to authenticated
  using (public.can_access_chat_room(room_id));

drop policy if exists "Admins have full access to chat room members" on public.chat_room_members;
create policy "Admins have full access to chat room members"
  on public.chat_room_members for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- chat_messages policies
drop policy if exists "Users can view messages in accessible chat rooms" on public.chat_messages;
create policy "Users can view messages in accessible chat rooms"
  on public.chat_messages for select
  to authenticated
  using (public.can_access_chat_room(room_id));

drop policy if exists "Admins have full access to chat messages" on public.chat_messages;
create policy "Admins have full access to chat messages"
  on public.chat_messages for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Safely add public.chat_messages to supabase_realtime publication
do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'chat_messages'
  ) then
    execute 'alter publication supabase_realtime add table public.chat_messages';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 6. Auto-Seed One Course Broadcast Room per Course
-- ---------------------------------------------------------------------------

insert into public.chat_rooms (room_type, course_id, title, description)
select
  'course_broadcast',
  c.id,
  c.title || ' — Course Room',
  'Official course room for announcements and discussion among enrolled ' || c.title || ' students.'
from public.courses c
on conflict (course_id) where (room_type = 'course_broadcast') do nothing;

commit;
