-- Trading Journal — Step 9: user_id + RLS lockdown
-- Paste into Supabase SQL Editor → New query → Run.
--
-- WARNING: This deletes all 22 demo trades from Step 8. They have no user_id
-- and cannot satisfy the new NOT NULL constraint. Accepted by user 2026-04-26.
--
-- After this migration:
--   • trades.user_id is filled automatically from auth.uid() on every insert
--   • RLS ensures each user only sees/edits their own trades
--   • SupabaseTradeRepository needs zero code changes (DB fills user_id)

-- ─────────────────────────────────────────────────────────────────────────────
-- 1) Wipe seed data
-- ─────────────────────────────────────────────────────────────────────────────
delete from public.trades;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2) user_id column
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades
  add column if not exists user_id uuid not null default auth.uid()
  references auth.users(id) on delete cascade;

create index if not exists trades_user_id_idx on public.trades (user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3) Enable RLS
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades enable row level security;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4) Policies — own-rows-only, all four operations
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists "trades_select_own" on public.trades;
create policy "trades_select_own"
  on public.trades for select
  using (auth.uid() = user_id);

drop policy if exists "trades_insert_own" on public.trades;
create policy "trades_insert_own"
  on public.trades for insert
  with check (auth.uid() = user_id);

drop policy if exists "trades_update_own" on public.trades;
create policy "trades_update_own"
  on public.trades for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "trades_delete_own" on public.trades;
create policy "trades_delete_own"
  on public.trades for delete
  using (auth.uid() = user_id);
