import { createClient } from "@supabase/supabase-js";

/**
 * 秘密キーを持つクライアント。RLS を通らないので、サーバーだけで使い、
 * 本人の行に書く時は、確かめ済みのユーザーの id を指定する。未設定なら null。
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
