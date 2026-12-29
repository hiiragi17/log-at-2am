import { signInWithGoogle, signOut } from "./auth/actions";

type Props = {
  /** null は Supabase の設定がまだの状態 */
  state: { email: string | null } | null;
  failed?: "login" | "logout";
};

export function AuthPanel({ state, failed }: Props) {
  if (!state) return <p>ログインは準備中です。</p>;

  return (
    <section>
      {failed && (
        <p role="alert">{failed === "login" ? "ログイン" : "ログアウト"}できませんでした。もう一度試してください。</p>
      )}
      {state.email ? (
        <form action={signOut}>
          <p>{state.email} でログイン中</p>
          <button type="submit">ログアウト</button>
        </form>
      ) : (
        <form action={signInWithGoogle}>
          <button type="submit">Google でログイン</button>
        </form>
      )}
    </section>
  );
}
