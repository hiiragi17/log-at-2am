import { readClaims } from "@/lib/supabase/claims";
import { createClient } from "@/lib/supabase/server";
import { AuthPanel } from "./AuthPanel";
import { Intro } from "./title/Intro";
import { ServerRoom } from "./title/ServerRoom";
import styles from "./title/title.module.css";
import { TitleMenu } from "./title/TitleMenu";

type Props = {
  searchParams: Promise<{ login?: string; logout?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const supabase = await createClient();
  const claims = supabase ? await readClaims(supabase) : undefined;
  const { login, logout } = await searchParams;

  return (
    <main className={styles.title}>
      <Intro />
      {/* JavaScript が動かない時は、演出を出さない */}
      <noscript>
        <style>{"[data-intro]{display:none!important}"}</style>
      </noscript>
      <h1 className={styles.logo}>
        <span>ログは</span>
        <span>2時に鳴く</span>
      </h1>
      <ServerRoom />
      <p className={styles.clock}>2:00</p>
      <TitleMenu />
      <AuthPanel
        state={supabase ? { email: claims?.email ?? null } : null}
        failed={login === "failed" ? "login" : logout === "failed" ? "logout" : undefined}
      />
    </main>
  );
}
