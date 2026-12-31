import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/supabase/auth";
import { loadPrologue } from "@/story/load";
import { Prologue } from "./Prologue";
import styles from "./prologue.module.css";

export const metadata: Metadata = {
  title: "プロローグ | ログは2時に鳴く",
};

export const dynamic = "force-dynamic";

export default async function Page() {
  await requireUser();
  return (
    <main className={styles.prologue}>
      <p>
        <Link href="/start">← 戻る</Link>
      </p>
      <Prologue story={await loadPrologue()} />
    </main>
  );
}
