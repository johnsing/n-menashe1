-- N-MENASHE Q&A privacy follow-up
-- Run this after 20261130000100_qa_questions.sql.
--
-- RLS decides which rows anonymous visitors may read; column privileges decide
-- which fields they may read. Without this migration, a direct PostgREST query
-- with the publishable key can request asker_email on published questions.
--
-- The dashboard reads Q&A with the service role, so it keeps full access. The
-- public site only needs the columns below.

revoke select on table public.qa_questions from anon, authenticated;

grant select (
  id,
  title,
  details,
  asker_name,
  tags,
  answer,
  status,
  created_at,
  updated_at
) on table public.qa_questions to anon, authenticated;

-- Quick verification (run manually):
--   select grantee, column_name
--   from information_schema.column_privileges
--   where table_schema = 'public'
--     and table_name = 'qa_questions'
--     and privilege_type = 'SELECT'
--     and grantee in ('anon', 'authenticated')
--   order by grantee, column_name;
--
-- asker_email must not appear in that result.
