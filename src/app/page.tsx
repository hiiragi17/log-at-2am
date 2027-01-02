import { loadSavedProfile } from "@/lib/records";
import { readClaims } from "@/lib/supabase/claims";
import { createClient } from "@/lib/supabase/server";
import { NightScene } from "./title/NightScene";
import styles from "./title/title.module.css";
import { TitleMenu } from "./title/TitleMenu";

type Props = {
  searchParams: Promise<{ login?: string; logout?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const supabase = await createClient();
  const claims = supabase ? await readClaims(supabase) : undefined;
  const { login, logout } = await searchParams;

  const signedIn = Boolean(claims);
  // ログインが未設定の環境では分からないので、両方出す。読めなかった時も、続きへの道は残す
  const saved =
    !supabase || (claims ? await loadSavedProfile({ supabase, userId: claims.sub, email: "" }).then(Boolean, () => true) : false);
  const message = !supabase
    ? ""
    : login === "failed"
      ? "ログインできませんでした。もう一度試してください。"
      : logout === "failed"
        ? // local のログアウトは、失効の要求が失敗しても端末のセッションを消す
          "この端末ではログアウトしました。サーバー側の失効には失敗しました。"
        : login === "required" && !signedIn
          ? "遊ぶにはログインが必要です。下のボタンから進んでください。"
          : "";

  return (
    <main className={styles.title}>
      <h1 className={styles.logo}>
        <span>ログは</span>
        <span>2時に鳴く</span>
      </h1>
      <NightScene />
      {message && <p role="alert">{message}</p>}
      <TitleMenu login={Boolean(supabase) && !signedIn} saved={saved} />
      {supabase && !signedIn && (
        <p className={styles.note}>
          Google でログインします。
          <br />
          遊んだことがある人は、続きから遊べます。
        </p>
      )}
    </main>
  );
}
