import type { Metadata } from "next";
import { requireUser } from "@/lib/supabase/auth";
import styles from "../start/start.module.css";
import { Settings } from "./Settings";

export const metadata: Metadata = { title: "設定 | ログは2時に鳴く" };

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <main className={styles.start}>
      <Settings email={user?.email ?? null} />
    </main>
  );
}
