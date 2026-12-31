"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AFTER_LOGIN, afterLoginPage } from "@/lib/afterLogin";
import { createClient } from "@/lib/supabase/server";

/** next は、ログインの後に開く画面 */
export async function signInWithGoogle(next: string) {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  if (!supabase || !origin) redirect("/?login=failed");

  // 戻り先の URL に ? を付けると Redirect URLs と合わなくなることがあるので、Cookie で渡す
  (await cookies()).set(AFTER_LOGIN, afterLoginPage(next), {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https:"),
    path: "/",
    maxAge: 600,
  });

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
