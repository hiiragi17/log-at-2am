import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "プライバシーポリシー | ログは2時に鳴く",
};

export default function Privacy() {
  return (
    <main>
      <h1>プライバシーポリシー</h1>
      <p>「ログは2時に鳴く」(以下、このゲーム) が扱う情報について説明します。</p>

      <h2>取得する情報</h2>
      <p>Google でログインした場合に、次の情報が認証サービス (Supabase) に保存されます。</p>
      <ul>
        <li>メールアドレス</li>
        <li>Google アカウントの表示名とプロフィール画像の URL (Google から渡されるもの)</li>
        <li>ログインした日時などの認証の記録</li>
      </ul>
      <p>
        このゲームが画面で使うのはメールアドレス (ログイン中の表示) だけです。表示名とプロフィール画像は使いません。Google
        のパスワードは受け取りません。
      </p>
      <p>また、サイトを配信する Vercel が、アクセスの記録 (IP アドレス、ブラウザの種類など) を扱います。</p>

      <h2>使う目的</h2>
      <p>ログインした人を見分けるため、不具合の調査と不正な利用の防止のためです。広告には使いません。</p>

      <h2>Cookie</h2>
      <p>ログインの状態を保つために Cookie を使います。広告や行動の追跡のための Cookie は使いません。</p>

      <h2>外部のサービス</h2>
      <p>
        ログインに Google、認証とデータの保存に Supabase、配信に Vercel
        を使います。これらを除き、法令にもとづく場合のほかは、第三者に情報を渡しません。
      </p>

      <h2>削除と問い合わせ</h2>
      <p>
        登録した情報の削除を希望する場合や、質問がある場合は、
        <a href="https://github.com/hiiragi17/log-at-2am/issues">GitHub の Issues</a>{" "}
        から連絡してください。Issues は誰でも読めるので、メールアドレスなどの個人情報は書かないでください。
      </p>

      <p>制定日: 2026年12月29日</p>
      <p>
        <Link href="/">トップに戻る</Link>
      </p>
    </main>
  );
}
