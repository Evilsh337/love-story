-- ============================================
-- 情侣网站 · Supabase 初始化脚本
-- 用法：Supabase 控制台 → 左侧「SQL Editor」→ 新建 query →
--       把下面整段粘贴进去 → 点「Run」→ 看到 Success 即可。
-- 只需运行一次。
-- ============================================

-- 1. 内容表（key-value 存全站可编辑内容）
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- 2. 相册表
create table if not exists public.photos (
  id bigint generated always as identity primary key,
  url text not null,
  caption text default '',
  created_at timestamptz default now()
);

-- 3. 开启 RLS
alter table public.site_content enable row level security;
alter table public.photos enable row level security;

-- 4. RLS 策略（允许发布密钥读写；私密站点，网址只给两人）
drop policy if exists "anon_site_content" on public.site_content;
create policy "anon_site_content" on public.site_content
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "anon_photos" on public.photos;
create policy "anon_photos" on public.photos
  for all to anon, authenticated using (true) with check (true);

-- 4.5 表级权限（关键：不加会报 permission denied for table）
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.site_content to anon, authenticated;
grant select, insert, update, delete on public.photos to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- 5. 创建照片存储桶（公开读）
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

-- 6. 存储桶策略
drop policy if exists "anon_upload_photos" on storage.objects;
create policy "anon_upload_photos" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'photos');

drop policy if exists "anon_read_photos" on storage.objects;
create policy "anon_read_photos" on storage.objects
  for select to anon, authenticated using (bucket_id = 'photos');

drop policy if exists "anon_update_photos" on storage.objects;
create policy "anon_update_photos" on storage.objects
  for update to anon, authenticated using (bucket_id = 'photos');

drop policy if exists "anon_delete_photos" on storage.objects;
create policy "anon_delete_photos" on storage.objects
  for delete to anon, authenticated using (bucket_id = 'photos');
