import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isOpen, loadCleared, loadSavedProfile } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";
import { SyncProfile } from "@/lib/SyncProfile";
import { listNights } from "@/nights/load";
import { MyPage } from "./MyPage";
import styles from "../start/start.module.css";

export const metadata: Metadata = { title: "マイページ | ログは2時に鳴く" };

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  const saved = user ? await loadSavedProfile(user) : null;
  // まだ姿を決めていない人は、はじめから
  if (user && !saved) redirect("/start");

  const cleared = user ? await loadCleared(user) : [];
  // ログインが未設定の環境では、記録が無いので全部開ける
  const nights = (await listNights()).map((n) => {
    const open = !user || isOpen(n.night, cleared);
    // まだ開いていない夜の題名は、ブラウザに渡さない
    return { ...n, title: open ? n.title : "", open, cleared: cleared.includes(n.night) };
  });

  return (
    <main className={styles.start}>
      {user && <SyncProfile owner={user.userId} profile={saved} />}
      <MyPage nights={nights} email={user?.email ?? null} />
    </main>
  );
}
