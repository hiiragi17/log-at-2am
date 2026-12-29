# データベース

| テーブル | 中身 | 読み書き |
| --- | --- | --- |
| `profiles` | 名前、アバター、音の設定 | 本人の行だけ |
| `progress` | 夜ごとの最高点、前回の結果、クリア日時 | 本人の行だけ |
| `night_answers` | 正解、解説、直した後の手がかり | サーバー (`service_role`) だけ |

## 本番に反映する

Supabase の SQL Editor で、`migrations/` の SQL をファイル名の順に一度ずつ流す。

本物の正解はコミットしない。投入する SQL は `private/` に置く。

## テスト

`pnpm test` で、`tests/` が手元の PostgreSQL (PGlite) に `migrations/` を流して権限を確かめる。Supabase のロールと `auth` は `tests/supabase-stub.sql` でまねているので、本番に反映したあとは Supabase の Security Advisor も確認する。
