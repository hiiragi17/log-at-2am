-- 夜の公開側 (知らせ、調べ先、選択肢など)。非公開側は night_answers。
-- ブラウザから直接は読ませず、サーバーが読んで画面に渡す。本物の中身はこのリポジトリに置かない。
create table public.nights (
  night smallint primary key check (night > 0),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.nights enable row level security;
revoke all on public.nights from anon, authenticated;
grant select, insert, update, delete on public.nights to service_role;
-- ポリシーは作らない。service_role (サーバー) だけが読める。
