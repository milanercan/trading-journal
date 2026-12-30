-- Trading Journal — Phase D: saved AI reviews
-- Paste into Supabase SQL Editor → New query → Run.
--
-- After this migration:
--   • New table ai_analyses (RLS, own-rows-only)
--   • Every review is saved, so opening it again costs nothing
--
-- Only adds a table, existing data stays untouched. Safe to re-run.

create table if not exists public.ai_analyses (
  id             uuid        primary key default gen_random_uuid(),
  user_id        uuid        not null default auth.uid()
                             references auth.users(id) on delete cascade,
  period         text        not null check (period in ('30','90','all')),
  trade_count    integer     not null,
  content        jsonb       not null,
  model          text        not null,
  input_tokens   integer     not null,
  output_tokens  integer     not null,
  created_at     timestamptz not null default now()
);

create index if not exists ai_analyses_user_created_idx
  on public.ai_analyses (user_id, created_at desc);

alter table public.ai_analyses enable row level security;

grant select, insert, delete on public.ai_analyses to authenticated;

drop policy if exists "ai_analyses_select_own" on public.ai_analyses;
create policy "ai_analyses_select_own" on public.ai_analyses
  for select using (auth.uid() = user_id);

drop policy if exists "ai_analyses_insert_own" on public.ai_analyses;
create policy "ai_analyses_insert_own" on public.ai_analyses
  for insert with check (auth.uid() = user_id);

drop policy if exists "ai_analyses_delete_own" on public.ai_analyses;
create policy "ai_analyses_delete_own" on public.ai_analyses
  for delete using (auth.uid() = user_id);
