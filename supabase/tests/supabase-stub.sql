-- テスト用に、Supabase が最初から持っているロールと auth を最小限まねる。本番には流さない。
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;

-- Supabase と同じく、public の新しいテーブルには全権限が自動で付く
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
