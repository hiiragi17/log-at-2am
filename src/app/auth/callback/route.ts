import { NextResponse } from "next/server";
import { AFTER_LOGIN, afterLoginPage } from "@/lib/afterLogin";
import { createClient } from "@/lib/supabase/server";

/** Google から戻ってきた code を、ログインの Cookie に交換する。 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const supabase = code ? await createClient() : null;

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const cookie = request.headers.get("cookie") ?? "";
      const saved = cookie.match(new RegExp(`(?:^|;\\s*)${AFTER_LOGIN}=([^;]*)`))?.[1];
      const response = NextResponse.redirect(`${origin}${afterLoginPage(saved?.replace("%2F", "/"))}`);
      response.cookies.delete(AFTER_LOGIN);
      return response;
    }
  }
  return NextResponse.redirect(`${origin}/?login=failed`);
}
