# ログは2時に鳴く

スマホで遊ぶ、インフラ障害の捜査ゲームです。開発中です。

```sh
pnpm install
pnpm dev
```

画面の見本は [mock/](mock/) にあります。開発の決まりは [CLAUDE.md](CLAUDE.md) を見てください。

Supabase と Google ログインの設定は [docs/supabase.md](docs/supabase.md) を見てください。

## Claude Code で開発する場合

`.env` をスクリプトから読めないように、`.claude/settings.json` でサンドボックスを有効にしています。Linux と WSL2 では `bubblewrap` と `socat` が必要です。サンドボックスが使えない環境では、Claude Code は起動しません。反映は `/status` と `/sandbox` で確認してください。

Claude Code はリポジトリのルートで起動してください。`src/` などのサブディレクトリから起動すると、ルートの `.claude/settings.json` が読み込まれず、サンドボックスと `.env` の読み取り拒否が適用されません。
