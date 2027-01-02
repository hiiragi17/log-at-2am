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

export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  await requireUser();
  const review = (await searchParams).from === "mypage";
  return (
    <main className={styles.prologue}>
      <p>
        <Link href={review ? "/mypage" : "/start"}>← 戻る</Link>
      </p>
      <Prologue story={await loadPrologue()} review={review} />
    </main>
  );
}
