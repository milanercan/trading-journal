-- Trading Journal — Phase A: journal v2 schema
-- Paste into Supabase SQL Editor → New query → Run.
--
-- After this migration:
--   • New tables: accounts, setups (each with RLS, own-rows-only)
--   • trades gets 11 new columns for futures / direct-P&L / setups / accounts /
--     sessions / news / no-trade entries / lessons / rating / contracts / manual R
--   • Stock-style fields (entry_price, exit_price, quantity) become nullable
--     so a futures trade can store just pnl_override + contracts
--   • The closed_requires_exit constraint is replaced with a smarter version
--     that allows EITHER classic (price + qty) OR direct P&L OR no-trade
--
-- Idempotent: safe to re-run.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1) accounts — prop firm / live / sim / eval account tracking
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.accounts (
  id                  uuid        primary key default gen_random_uuid(),
  user_id             uuid        not null default auth.uid()
                                  references auth.users(id) on delete cascade,
  name                text        not null,
  kind                text        not null check (kind in ('eval','xfa','live','sim')),
  starting_balance    numeric              check (starting_balance is null or starting_balance >= 0),
  daily_loss_limit    numeric              check (daily_loss_limit is null or daily_loss_limit >= 0),
  max_loss_limit      numeric              check (max_loss_limit is null or max_loss_limit >= 0),
  status              text        not null default 'active'
                                  check (status in ('active','blown','passed','paused')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (user_id, name)
);

create index if not exists accounts_user_id_idx on public.accounts (user_id);

drop trigger if exists accounts_set_updated_at on public.accounts;
create trigger accounts_set_updated_at
  before update on public.accounts
  for each row execute function public.set_updated_at();

alter table public.accounts enable row level security;

drop policy if exists "accounts_select_own" on public.accounts;
create policy "accounts_select_own" on public.accounts
  for select using (auth.uid() = user_id);

drop policy if exists "accounts_insert_own" on public.accounts;
create policy "accounts_insert_own" on public.accounts
  for insert with check (auth.uid() = user_id);

drop policy if exists "accounts_update_own" on public.accounts;
create policy "accounts_update_own" on public.accounts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "accounts_delete_own" on public.accounts;
create policy "accounts_delete_own" on public.accounts
  for delete using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2) setups — trading models / strategies (ICT, CON, REV, etc.)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.setups (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null default auth.uid()
                          references auth.users(id) on delete cascade,
  code        text        not null,
  name        text        not null,
  description text,
  color       text        not null default '#a855f7',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, code)
);

create index if not exists setups_user_id_idx on public.setups (user_id);

drop trigger if exists setups_set_updated_at on public.setups;
create trigger setups_set_updated_at
  before update on public.setups
  for each row execute function public.set_updated_at();

alter table public.setups enable row level security;

drop policy if exists "setups_select_own" on public.setups;
create policy "setups_select_own" on public.setups
  for select using (auth.uid() = user_id);

drop policy if exists "setups_insert_own" on public.setups;
create policy "setups_insert_own" on public.setups
  for insert with check (auth.uid() = user_id);

drop policy if exists "setups_update_own" on public.setups;
create policy "setups_update_own" on public.setups
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "setups_delete_own" on public.setups;
create policy "setups_delete_own" on public.setups
  for delete using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3) Extend trades — additive, all nullable, no data loss
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades
  add column if not exists account_id        uuid references public.accounts(id) on delete set null,
  add column if not exists setup_id          uuid references public.setups(id)   on delete set null,
  add column if not exists session           text,
  add column if not exists news_event        text,
  add column if not exists is_no_trade       boolean not null default false,
  add column if not exists bias              text,
  add column if not exists lessons           text,
  add column if not exists rating            text,
  add column if not exists pnl_override      numeric,
  add column if not exists contracts         numeric,
  add column if not exists r_multiple_manual numeric;

-- Check constraints for the new text columns (drop/recreate so re-runs are safe)
alter table public.trades drop constraint if exists trades_session_check;
alter table public.trades add  constraint trades_session_check
  check (session is null or session in ('NY','LO','PM','Asia','Other'));

alter table public.trades drop constraint if exists trades_bias_check;
alter table public.trades add  constraint trades_bias_check
  check (bias is null or bias in ('bullish','bearish','neutral'));

alter table public.trades drop constraint if exists trades_rating_check;
alter table public.trades add  constraint trades_rating_check
  check (rating is null or rating in ('A+','A','B','C'));

-- ─────────────────────────────────────────────────────────────────────────────
-- 4) Loosen stock-style fields — make them nullable for futures / direct P&L
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades alter column entry_price drop not null;
alter table public.trades alter column quantity    drop not null;

-- ─────────────────────────────────────────────────────────────────────────────
-- 5) Replace closed_requires_exit with a smarter version
--    Logic:
--      • No-trade entries (is_no_trade=true): nothing else required.
--      • Open trades: nothing else required.
--      • Closed trades: must have either a direct P&L (pnl_override) OR
--        the full classic stock-style trio (entry_price + exit_price + quantity).
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades drop constraint if exists trades_closed_requires_exit;
alter table public.trades add  constraint trades_closed_requires_exit check (
  is_no_trade = true
  or status   = 'open'
  or pnl_override is not null
  or (entry_price is not null and exit_price is not null and quantity is not null and exit_at is not null)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6) Indexes for the new filter dimensions
-- ─────────────────────────────────────────────────────────────────────────────
create index if not exists trades_account_id_idx   on public.trades (account_id);
create index if not exists trades_setup_id_idx     on public.trades (setup_id);
create index if not exists trades_session_idx      on public.trades (session);
create index if not exists trades_is_no_trade_idx  on public.trades (is_no_trade) where is_no_trade = true;
