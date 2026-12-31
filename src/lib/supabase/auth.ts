import { redirect } from "next/navigation";
import { readClaims } from "./claims";
import { createClient } from "./server";

/**
 * 遊ぶ画面と、そのサーバーアクションの入口。ログインしていなければトップへ戻す。
 * Supabase が未設定の環境 (手元や CI) では null を返し、そのまま遊べる。
 */
export async function requireUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const claims = await readClaims(supabase);
  if (!claims) redirect("/?login=required");
  return { supabase, userId: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
}

export type User = NonNullable<Awaited<ReturnType<typeof requireUser>>>;
