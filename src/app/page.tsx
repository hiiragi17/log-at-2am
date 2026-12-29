import { readClaims } from "@/lib/supabase/claims";
import { createClient } from "@/lib/supabase/server";
import { AuthPanel } from "./AuthPanel";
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

  return (
    <main className={styles.title}>
      <h1 className={styles.logo}>
        <span>ログは</span>
        <span>2時に鳴く</span>
      </h1>
      <NightScene />
      <TitleMenu />
      <AuthPanel
        state={supabase ? { email: claims?.email ?? null } : null}
        failed={login === "failed" ? "login" : logout === "failed" ? "logout" : undefined}
      />
    </main>
  );
}
