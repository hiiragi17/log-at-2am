import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasCleared, loadSavedProfile } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";
import { SyncProfile } from "@/lib/SyncProfile";
import { MyPage } from "./MyPage";
import styles from "../start/start.module.css";

export const metadata: Metadata = { title: "マイページ | ログは2時に鳴く" };

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  const saved = user ? await loadSavedProfile(user) : null;
  // まだ姿を決めていない人は、はじめから
  if (user && !saved) redirect("/start");

  return (
    <main className={styles.start}>
      {user && <SyncProfile owner={user.userId} profile={saved} />}
      <MyPage cleared={user ? await hasCleared(user, 1) : false} email={user?.email ?? null} />
    </main>
  );
}
