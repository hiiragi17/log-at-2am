import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * ログイン中なら claims を返す。
 * Cookie が壊れていると getClaims() は例外を投げることがあるので、未ログインとして扱う。
 */
export async function readClaims(supabase: SupabaseClient) {
  try {
    return (await supabase.auth.getClaims()).data?.claims;
  } catch (error) {
    console.warn("ログインの Cookie を読めませんでした", error);
    return undefined;
  }
}
