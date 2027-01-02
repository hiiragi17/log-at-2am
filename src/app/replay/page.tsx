import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { loadCleared } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";
import { loadNight } from "@/nights/load";
import { Replay } from "./Replay";

export const metadata: Metadata = { title: "ふりかえる | ログは2時に鳴く" };

export const dynamic = "force-dynamic";

/** 復旧した夜の物語を読み返す。?n=2 で第2夜 */
export default async function Page({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const no = Number((await searchParams).n ?? 1);
  if (!Number.isInteger(no) || no < 1) redirect("/mypage");
  const user = await requireUser();
  // 夜明けの会話は、復旧するまで見せない
  if (user && !(await loadCleared(user)).includes(no)) redirect("/mypage");
  const loaded = await loadNight(no);
  if (!loaded) notFound();
  // 画面に渡すのは会話だけ。正解や解説は渡さない
  return <Replay no={loaded.night.no} before={loaded.night.talk} after={loaded.secret.clear.talk} />;
}
