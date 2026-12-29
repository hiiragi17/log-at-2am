import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Google から戻ってきた code を、ログインの Cookie に交換する。 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const supabase = code ? await createClient() : null;

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }
  return NextResponse.redirect(`${origin}/?login=failed`);
}
