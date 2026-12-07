-- ============================================
-- 情侣网站 · 补充权限（修复 permission denied）
-- 用法：Supabase 控制台 → SQL Editor → 新建 query →
--       粘贴整段 → Run → Success 即可。只需运行一次。
-- ============================================

-- 让 anon（发布密钥）能访问 schema 和表
grant usage on schema public to anon, authenticated;

-- 表级读写权限
grant select, insert, update, delete on public.site_content to anon, authenticated;
grant select, insert, update, delete on public.photos to anon, authenticated;

-- 自增列/序列权限
grant usage, select on all sequences in schema public to anon, authenticated;
