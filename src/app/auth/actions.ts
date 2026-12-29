"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signInWithGoogle() {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  if (!supabase || !origin) redirect("/?login=failed");

  // 戻り先は Supabase の Redirect URLs に登録したものだけが使われる
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/?login=failed");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  // この端末だけログアウトする
  const result = await supabase?.auth.signOut({ scope: "local" });
  redirect(result?.error ? "/?logout=failed" : "/");
}
