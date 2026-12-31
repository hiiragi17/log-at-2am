import type { Metadata } from "next";
import Link from "next/link";
import { loadSavedProfile } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";
import { SyncProfile } from "@/lib/SyncProfile";
import { Setup } from "./Setup";
import styles from "./start.module.css";

export const metadata: Metadata = {
  title: "はじめに | ログは2時に鳴く",
};

export const dynamic = "force-dynamic";

/** ?edit=1 はマイページからの直し。保存するとマイページに戻る */
export default async function Start({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const user = await requireUser();
  const saved = user ? await loadSavedProfile(user) : null;
  const edit = (await searchParams).edit === "1";

  return (
    <main className={styles.start}>
      <p>{edit ? <Link href="/mypage">← マイページへ</Link> : <Link href="/">← トップへ</Link>}</p>
      <h1>今夜の当直は、どんな人？</h1>
      {user && <SyncProfile owner={user.userId} profile={saved} />}
      <Setup edit={edit} />
    </main>
  );
}
