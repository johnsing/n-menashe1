-- N-MENASHE admin dashboard
-- Run this in the Supabase SQL editor, or commit it and use the Supabase CLI.
--
-- After running:
--   1. Create an email/password user in Authentication > Users.
--   2. Add that email to public.admin_users (see the example at the bottom).
--   3. Sign in at /admin/login.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Admin allowlist
-- ---------------------------------------------------------------------------

create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now(),
  constraint admin_users_email_lowercase check (email = lower(email))
);

alter table public.admin_users enable row level security;

-- No policies on purpose: the browser cannot read or write this table. The
-- security-definer function below and the server-side service role can.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Videos
-- ---------------------------------------------------------------------------

create table if not exists public.videos (
  id text primary key,
  title text not null,
  speaker text not null default '',
  category text,
  created_at timestamptz not null default now()
);

alter table public.videos
  add column if not exists created_at timestamptz not null default now();

alter table public.videos
  alter column speaker set default '';

-- Replace any previous public insert/delete policies. Visitors keep read
-- access; only authenticated admins may add, edit, or remove videos.
do $$
declare
  policy_record record;
begin
  for policy_record in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'videos'
  loop
    execute format(
      'drop policy %I on public.videos',
      policy_record.policyname
    );
  end loop;
end
$$;

alter table public.videos enable row level security;

create policy "Videos are publicly readable"
  on public.videos
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert videos"
  on public.videos
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update videos"
  on public.videos
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete videos"
  on public.videos
  for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Contact inbox
-- ---------------------------------------------------------------------------

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null
    check (char_length(name) between 2 and 100),
  email text not null
    check (char_length(email) between 5 and 254),
  phone text not null default ''
    check (char_length(phone) <= 40),
  topic text not null default 'general'
    check (topic in ('general', 'accessibility', 'content', 'other')),
  message text not null
    check (char_length(message) between 10 and 4000),
  locale text not null default 'he'
    check (locale in ('he', 'en')),
  status text not null default 'new'
    check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_status_created_idx
  on public.contact_messages (status, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists contact_messages_set_updated_at
  on public.contact_messages;

create trigger contact_messages_set_updated_at
  before update on public.contact_messages
  for each row
  execute function public.set_updated_at();

alter table public.contact_messages enable row level security;

-- Inserts happen only through the server-side service role, after the contact
-- form has been validated. There is deliberately no anonymous insert policy.
drop policy if exists "Admins can read contact messages"
  on public.contact_messages;
drop policy if exists "Admins can update contact messages"
  on public.contact_messages;
drop policy if exists "Admins can delete contact messages"
  on public.contact_messages;

create policy "Admins can read contact messages"
  on public.contact_messages
  for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update contact messages"
  on public.contact_messages
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete contact messages"
  on public.contact_messages
  for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Bootstrap an admin
-- ---------------------------------------------------------------------------

-- Create the user first in Authentication > Users, then run:
--
-- insert into public.admin_users (email)
-- values ('admin@example.com')
-- on conflict (email) do nothing;
--
-- Verify:
--
-- select * from public.admin_users;
