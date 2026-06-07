-- Trading Journal — Supabase schema
-- Paste this into the Supabase SQL Editor (Dashboard → SQL Editor → New query) and Run.
-- Safe to re-run: uses IF NOT EXISTS / ON CONFLICT.
--
-- Step 8: schema only, RLS disabled (single-user dev).
-- Step 9 will add a user_id column + enable RLS once auth lands.

-- ─────────────────────────────────────────────────────────────────────────────
-- Table
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.trades (
  id                text        primary key,
  symbol            text        not null,
  asset_class       text        not null check (asset_class in ('stock','etf','crypto','forex','futures','options')),
  direction         text        not null check (direction in ('long','short')),
  status            text        not null check (status in ('open','closed')),

  entry_price       numeric     not null check (entry_price > 0),
  exit_price        numeric              check (exit_price is null or exit_price > 0),
  quantity          numeric     not null check (quantity > 0),
  stop_loss         numeric              check (stop_loss is null or stop_loss > 0),
  take_profit       numeric              check (take_profit is null or take_profit > 0),

  entry_at          timestamptz not null,
  exit_at           timestamptz,

  emotion           text        not null check (emotion in (
    'calm','confident','focused','anxious','fearful','greedy','fomo','revenge','frustrated','distracted'
  )),
  execution_quality smallint    not null check (execution_quality between 1 and 5),
  tags              text[]      not null default '{}',
  notes             text,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint trades_closed_requires_exit check (
    status = 'open' or (exit_price is not null and exit_at is not null)
  ),
  constraint trades_exit_after_entry check (
    exit_at is null or exit_at >= entry_at
  )
);

create index if not exists trades_entry_at_idx on public.trades (entry_at desc);
create index if not exists trades_symbol_idx   on public.trades (symbol);

-- ─────────────────────────────────────────────────────────────────────────────
-- updated_at trigger
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trades_set_updated_at on public.trades;
create trigger trades_set_updated_at
  before update on public.trades
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────────────────────────────────────
-- Disabled in Step 8. Step 9 enables it once auth is wired up.
alter table public.trades disable row level security;

-- ─────────────────────────────────────────────────────────────────────────────
-- Seed data — 22 demo trades. Optional. Skip the block below for an empty journal.
-- ─────────────────────────────────────────────────────────────────────────────

insert into public.trades (
  id, symbol, asset_class, direction, status,
  entry_price, exit_price, quantity, stop_loss, take_profit,
  entry_at, exit_at,
  emotion, execution_quality, tags, notes,
  created_at, updated_at
) values
  ('trd_001','SPY','etf','long','closed',612.4,618.9,50,609.0,620.0,'2026-03-16T13:35:00Z','2026-03-16T15:10:00Z','calm',5,array['breakout','trend-following'],'Clean breakout above prior day high. Sized correctly, exited at planned target.','2026-03-16T13:35:00Z','2026-03-16T15:10:00Z'),
  ('trd_002','NVDA','stock','long','closed',142.8,138.2,100,138.0,150.0,'2026-03-17T14:05:00Z','2026-03-17T18:42:00Z','anxious',3,array['earnings-week','tech'],'Got chopped around. Stop hit by 20 cents on a fakeout. Should have waited for confirmation.','2026-03-17T14:05:00Z','2026-03-17T18:42:00Z'),
  ('trd_003','AAPL','stock','short','closed',224.5,220.1,80,227.0,219.0,'2026-03-19T13:50:00Z','2026-03-19T19:25:00Z','confident',4,array['reversal','tech'],'Rejection at resistance. Held through small pullback, exited near target.','2026-03-19T13:50:00Z','2026-03-19T19:25:00Z'),
  ('trd_004','TSLA','stock','long','closed',268.2,261.4,60,264.0,278.0,'2026-03-20T16:15:00Z','2026-03-20T19:55:00Z','fomo',2,array['momentum','fomo'],'Chased a green candle without setup. Stopped out fast. Classic FOMO mistake.','2026-03-20T16:15:00Z','2026-03-20T19:55:00Z'),
  ('trd_005','BTC-USD','crypto','long','closed',84200,87100,0.25,83000,87000,'2026-03-23T08:20:00Z','2026-03-23T22:40:00Z','focused',5,array['swing','crypto'],'Patient swing entry off the daily 50EMA. Held overnight to target.','2026-03-23T08:20:00Z','2026-03-23T22:40:00Z'),
  ('trd_006','SPY','etf','short','closed',615.1,615.1,40,617.5,611.0,'2026-03-25T14:00:00Z','2026-03-25T15:20:00Z','calm',4,array['scalp'],'Choppy range. Closed at entry to free up risk capacity.','2026-03-25T14:00:00Z','2026-03-25T15:20:00Z'),
  ('trd_007','MSFT','stock','long','closed',438.6,446.2,50,435.0,446.0,'2026-03-27T13:45:00Z','2026-03-27T17:30:00Z','confident',5,array['breakout','tech'],'Bull flag continuation. Hit target almost exactly.','2026-03-27T13:45:00Z','2026-03-27T17:30:00Z'),
  ('trd_008','EURUSD','forex','short','closed',1.0892,1.0934,50000,1.092,1.084,'2026-03-30T08:10:00Z','2026-03-30T11:05:00Z','revenge',1,array['forex','revenge-trade'],'Revenge entry after losing trade earlier. No setup. Took max stop.','2026-03-30T08:10:00Z','2026-03-30T11:05:00Z'),
  ('trd_009','NVDA','stock','long','closed',145.3,152.8,100,142.5,153.0,'2026-04-01T13:40:00Z','2026-04-01T19:50:00Z','confident',5,array['trend-following','tech'],'Followed plan to the letter. Strong trend day.','2026-04-01T13:40:00Z','2026-04-01T19:50:00Z'),
  ('trd_010','ETH-USD','crypto','long','closed',3210,3318,3,3170,3320,'2026-04-03T07:30:00Z','2026-04-03T20:15:00Z','focused',4,array['swing','crypto'],'Solid swing. Trimmed slightly early but exited near target.','2026-04-03T07:30:00Z','2026-04-03T20:15:00Z'),
  ('trd_011','AAPL','stock','long','closed',226.8,224.1,70,224.0,232.0,'2026-04-06T14:25:00Z','2026-04-06T16:40:00Z','anxious',2,array['mean-reversion'],'Hesitated on entry, got worse fill. Stopped out shortly after.','2026-04-06T14:25:00Z','2026-04-06T16:40:00Z'),
  ('trd_012','TSLA','stock','short','closed',274.5,266.2,50,278.0,265.0,'2026-04-08T13:55:00Z','2026-04-08T18:20:00Z','focused',5,array['reversal'],'Lower-high rejection on the 15m. Clean execution.','2026-04-08T13:55:00Z','2026-04-08T18:20:00Z'),
  ('trd_013','SPY','etf','long','closed',619.7,621.8,60,618.0,622.0,'2026-04-10T14:00:00Z','2026-04-10T16:15:00Z','calm',4,array['scalp'],'Small win. Tight risk, hit partial target.','2026-04-10T14:00:00Z','2026-04-10T16:15:00Z'),
  ('trd_014','NVDA','stock','short','closed',156.2,159.8,80,159.5,150.0,'2026-04-13T15:30:00Z','2026-04-13T19:10:00Z','greedy',2,array['counter-trend'],'Tried to short a strong uptrend. Held past stop hoping for reversal.','2026-04-13T15:30:00Z','2026-04-13T19:10:00Z'),
  ('trd_015','BTC-USD','crypto','long','closed',88500,88500,0.2,87800,90500,'2026-04-15T10:20:00Z','2026-04-15T18:40:00Z','fomo',3,array['crypto','fomo'],'Chased a pump, scratched flat when momentum faded.','2026-04-15T10:20:00Z','2026-04-15T18:40:00Z'),
  ('trd_016','MSFT','stock','short','closed',449.0,453.6,45,453.0,442.0,'2026-04-17T15:05:00Z','2026-04-17T18:25:00Z','distracted',2,array['counter-trend'],'Was on a call, missed initial momentum. Stop hit cleanly.','2026-04-17T15:05:00Z','2026-04-17T18:25:00Z'),
  ('trd_017','AAPL','stock','long','closed',228.4,234.6,80,226.0,235.0,'2026-04-20T13:45:00Z','2026-04-20T19:30:00Z','confident',5,array['breakout','tech'],'Textbook flag breakout. Held to near target.','2026-04-20T13:45:00Z','2026-04-20T19:30:00Z'),
  ('trd_018','SPY','etf','long','closed',624.2,627.1,70,622.5,628.0,'2026-04-22T14:10:00Z','2026-04-22T17:45:00Z','calm',4,array['trend-following'],'Solid trend day continuation.','2026-04-22T14:10:00Z','2026-04-22T17:45:00Z'),
  ('trd_019','TSLA','stock','short','closed',281.0,285.3,40,285.0,272.0,'2026-04-24T15:20:00Z','2026-04-24T19:00:00Z','frustrated',2,array['counter-trend'],'Forced a short into strength after morning losses. Bad decision.','2026-04-24T15:20:00Z','2026-04-24T19:00:00Z'),
  ('trd_020','NVDA','stock','long','open',161.5,null,60,158.0,170.0,'2026-04-24T19:35:00Z',null,'focused',4,array['swing','tech'],'Swing entry off the rising 20EMA. Plan to hold a few days.','2026-04-24T19:35:00Z','2026-04-24T19:35:00Z'),
  ('trd_021','EURUSD','forex','long','open',1.0865,null,60000,1.0838,1.094,'2026-04-25T07:50:00Z',null,'calm',4,array['forex','swing'],'London session breakout, holding for daily target.','2026-04-25T07:50:00Z','2026-04-25T07:50:00Z'),
  ('trd_022','BTC-USD','crypto','long','open',90100,null,0.18,89200,93000,'2026-04-26T09:15:00Z',null,'confident',5,array['swing','crypto'],'Daily continuation setup. Patient entry on retest.','2026-04-26T09:15:00Z','2026-04-26T12:00:00Z')
on conflict (id) do nothing;
