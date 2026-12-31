-- 夜の外の会話 (プロローグなど)。ブラウザから直接は読ませず、サーバーが読んで画面に渡す。
-- 本物の文章はこのリポジトリに置かない。
create table public.stories (
  id text primary key check (id ~ '^[a-z0-9-]{1,64}$'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.stories enable row level security;
revoke all on public.stories from anon, authenticated;
grant select, insert, update, delete on public.stories to service_role;
-- ポリシーは作らない。service_role (サーバー) だけが読める。
