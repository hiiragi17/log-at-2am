# Supabase と Google ログインの設定

コードのほかに、次の設定が一度だけ必要です。鍵やシークレットは、リポジトリ、イシュー、PR に書かないでください。

## 1. Supabase

1. プロジェクトを作る (Region は Northeast Asia (Tokyo))。
2. Project Settings の API で、Project URL と publishable key を控える。
3. Authentication の Sign In / Providers で Google を開き、callback URL (`https://<プロジェクトID>.supabase.co/auth/v1/callback`) を控える。

## 2. Google Cloud

1. OAuth 同意画面を作る。プライバシーポリシーの URL は `https://log-at-2am.vercel.app/privacy`。
2. 認証情報で OAuth クライアント ID (ウェブアプリケーション) を作り、承認済みのリダイレクト URI に 1-3 の callback URL を入れる。
3. クライアント ID とクライアント シークレットを、Supabase の Google の欄に入れて有効にする。

## 3. 戻り先の登録 (Supabase)

Authentication の URL Configuration に入れる。

- Site URL: `https://log-at-2am.vercel.app`
- Redirect URLs:
  - `https://log-at-2am.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback`
  - `https://log-at-2am-*-hiiragi17s-projects.vercel.app/auth/callback` (プレビューでも試す場合)

## 4. 環境変数

Vercel の Settings の Environment Variables と、手元の `.env.local` に入れる。

- `NEXT_PUBLIC_SUPABASE_URL`: 1-2 の Project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: 1-2 の publishable key

本物の夜を読むには、Vercel にだけ次も入れる (手元の `.env.local` には入れない)。

- `SUPABASE_SECRET_KEY`: Project Settings の API Keys の secret key (`sb_secret_` で始まる)

テーブルの作り方と夜の入れ方は [supabase/README.md](../supabase/README.md) を参照。

Vercel に入れたあとは、デプロイし直すと反映されます。
