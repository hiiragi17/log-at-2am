-- 本人の行だけ読み書きできる profiles と progress、ブラウザから読めない正解のテーブル。
-- Supabase は public の新しいテーブルに anon と authenticated の権限を自動で付けるので、
-- いったん全部外してから、必要な分だけ付ける。

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  avatar jsonb not null default '{}' check (octet_length(avatar::text) <= 1024),
  sound jsonb not null default '{}' check (octet_length(sound::text) <= 1024),
  updated_at timestamptz not null default now()
);

create table public.progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  night smallint not null check (night > 0),
  best_score integer not null default 0 check (best_score >= 0),
  last_result jsonb check (octet_length(last_result::text) <= 8192),
  cleared_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, night)
);

-- 正解、解説、直した後に変わる手がかり。中身の形は #6 で決める。
-- 本物の中身はこのリポジトリに置かない。
create table public.night_answers (
  night smallint primary key check (night > 0),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.night_answers enable row level security;

revoke all on public.profiles, public.progress, public.night_answers from anon, authenticated;

grant select, insert, update, delete on public.profiles, public.progress to authenticated;
grant select, insert, update, delete on public.profiles, public.progress, public.night_answers to service_role;

create policy "本人の profiles" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "本人の progress" on public.progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- night_answers はポリシーを作らない。service_role (サーバー) だけが読める。
