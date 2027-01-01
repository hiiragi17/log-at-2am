import { redirect } from "next/navigation";
import { isOpen, loadCleared } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";

/** ログインと順番を確かめる。まだ開いていない夜は、マイページへ戻す */
export async function requireNight(no: number) {
  if (!Number.isInteger(no) || no < 1) redirect("/mypage");
  const user = await requireUser();
  if (user && no > 1 && !isOpen(no, await loadCleared(user))) redirect("/mypage");
  return user;
}
