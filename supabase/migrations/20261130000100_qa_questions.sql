-- N-MENASHE Q&A
-- Run this after 20261130000000_admin_dashboard.sql.
--
-- Public visitors can read published questions and submit new questions from
-- /qa. Submissions are validated and inserted by the server with the service
-- role, so there is deliberately no anonymous insert policy.
--
-- Admins manage every question from /admin/qa.

create extension if not exists pgcrypto;

create table if not exists public.qa_questions (
  id uuid primary key default gen_random_uuid(),
  title text not null
    check (char_length(title) between 3 and 180),
  details text not null
    check (char_length(details) between 10 and 4000),
  asker_name text not null default ''
    check (char_length(asker_name) <= 100),
  asker_email text not null default ''
    check (char_length(asker_email) <= 254),
  tags text[] not null default '{}'::text[]
    check (coalesce(array_length(tags, 1), 0) <= 6),
  answer text not null default ''
    check (char_length(answer) <= 8000),
  status text not null default 'new'
    check (status in ('new', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists qa_questions_status_created_idx
  on public.qa_questions (status, created_at desc);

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

drop trigger if exists qa_questions_set_updated_at
  on public.qa_questions;

create trigger qa_questions_set_updated_at
  before update on public.qa_questions
  for each row
  execute function public.set_updated_at();

alter table public.qa_questions enable row level security;

-- Replace any previous policies so this migration can be re-run safely.
do $$
declare
  policy_record record;
begin
  for policy_record in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'qa_questions'
  loop
    execute format(
      'drop policy %I on public.qa_questions',
      policy_record.policyname
    );
  end loop;
end
$$;

create policy "Published questions are publicly readable"
  on public.qa_questions
  for select
  to anon, authenticated
  using (status = 'published');

create policy "Admins can read all questions"
  on public.qa_questions
  for select
  to authenticated
  using (public.is_admin());

create policy "Admins can insert questions"
  on public.qa_questions
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update questions"
  on public.qa_questions
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete questions"
  on public.qa_questions
  for delete
  to authenticated
  using (public.is_admin());
