import { requireUser } from "@/lib/supabase/auth";
import type { Metadata } from "next";
import Link from "next/link";
import { loadTraining } from "@/story/load";
import { publicTraining } from "@/story/training";
import styles from "../prologue/prologue.module.css";
import { Training } from "./Training";

export const metadata: Metadata = { title: "研修 | ログは2時に鳴く" };

// 内容は Supabase で直せるので、開くたびに読む
export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  await requireUser();
  const training = await loadTraining();
  return (
    <main className={styles.prologue}>
      <Link href="/">← 戻る</Link>
      <Training training={publicTraining(training)} version={training.version} />
    </main>
  );
}
