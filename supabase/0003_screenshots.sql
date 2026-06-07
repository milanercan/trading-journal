-- Trading Journal — Step 10: trade screenshots
-- Paste into Supabase SQL Editor → New query → Run.
--
-- After this migration:
--   • trades.screenshot_path stores the storage path (or NULL when no screenshot)
--   • Private bucket `trade-screenshots` exists
--   • Storage RLS: each user can only read/write objects under their own
--     {user_id}/... folder inside this bucket. Other buckets are unaffected.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1) Column on trades
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.trades
  add column if not exists screenshot_path text;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2) Private bucket
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('trade-screenshots', 'trade-screenshots', false)
on conflict (id) do nothing;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3) Storage RLS — own-folder-only, scoped to this bucket
-- ─────────────────────────────────────────────────────────────────────────────
-- The path convention is {user_id}/{trade_id}/{filename}, so the first folder
-- segment must equal the authenticated user's id.

drop policy if exists "trade_screenshots_select_own" on storage.objects;
create policy "trade_screenshots_select_own"
  on storage.objects for select
  using (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "trade_screenshots_insert_own" on storage.objects;
create policy "trade_screenshots_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "trade_screenshots_update_own" on storage.objects;
create policy "trade_screenshots_update_own"
  on storage.objects for update
  using (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "trade_screenshots_delete_own" on storage.objects;
create policy "trade_screenshots_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
