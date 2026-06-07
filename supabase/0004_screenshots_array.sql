-- Trading Journal — Step 10b: multiple screenshots per trade
-- Paste into Supabase SQL Editor → New query → Run.
--
-- After this migration:
--   • trades.screenshot_paths is a non-null text[] (default: empty array)
--   • Existing single screenshots are migrated into arrays of one element
--   • The old screenshot_path column is dropped
--   • Storage bucket and RLS policies from 0003 are unchanged

-- ─────────────────────────────────────────────────────────────────────────────
-- 1) Add the new column
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades
  add column if not exists screenshot_paths text[] not null default '{}';

-- ─────────────────────────────────────────────────────────────────────────────
-- 2) Migrate existing single-screenshot rows into the array
-- ─────────────────────────────────────────────────────────────────────────────
update public.trades
set screenshot_paths = array[screenshot_path]
where screenshot_path is not null
  and (screenshot_paths is null or array_length(screenshot_paths, 1) is null);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3) Drop the old column
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades
  drop column if exists screenshot_path;
