# データベース

| テーブル | 中身 | 読み書き |
| --- | --- | --- |
| `profiles` | 名前、アバター、音の設定 | 本人の行だけ |
| `progress` | 夜ごとの最高点、前回の結果、クリア日時 | 本人の行を読むだけ。書くのはサーバー (`service_role`) |
| `nights` | 夜の公開側 (知らせ、調べ先、選択肢など) | サーバー (`service_role`) だけ |
| `night_answers` | 正解、解説、直した後の手がかり | サーバー (`service_role`) だけ |
| `stories` | 夜の外の会話 (`id` が `prologue` の行がプロローグ、`training` の行が研修) | サーバー (`service_role`) だけ |

## 本番に反映する

Supabase の SQL Editor で、`migrations/` の SQL をファイル名の順に一度ずつ流す。

## 本物の夜を入れる

Table Editor で、同じ `night` の番号の行を2つのテーブルに1つずつ作り、`content` に JSON を貼る。形は `src/nights/schema.ts` で、見本は `src/nights/sample/` にある。

| テーブル | 貼る JSON |
| --- | --- |
| `nights` | `public.json` の形 |
| `night_answers` | `secret.json` の形 |

第1夜は、2つとも行がない間は見本の夜になる。第2夜からは、行を入れるとマイページに出て、前の夜を直すと遊べる。片方だけや、形がおかしい時は当直画面がエラーになり、理由は Vercel のログに出る。

### 入れた後の夜を直す

Table Editor で1行ずつ直すと、その間は新しい本文と古い正解の組で判定される。SQL Editor で2つをまとめて更新する (`1` は夜の番号)。

```sql
begin;
update public.nights set content = $json$ ここに public.json $json$::jsonb, updated_at = now() where night = 1;
update public.night_answers set content = $json$ ここに secret.json $json$::jsonb, updated_at = now() where night = 1;
commit;
```

本物の夜はコミットしない。手元に置く時は `private/` に置く。

## 本物の会話を入れる

`stories` に、`id` と `content` の行を作る。形はプロローグが `src/story/schema.ts`、研修が `src/story/training.ts`、見本は `src/story/sample/`。研修の行には正解が入る。行がない間は見本が出る。本物の文章はコミットしない。

## テスト

`pnpm test` で、`tests/` が手元の PostgreSQL (PGlite) に `migrations/` を流して権限を確かめる。Supabase のロールと `auth` は `tests/supabase-stub.sql` でまねているので、本番に反映したあとは Supabase の Security Advisor も確認する。
