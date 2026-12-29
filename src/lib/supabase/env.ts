/**
 * Supabase の接続先。どちらもブラウザに出てよい値。
 * 未設定なら null を返し、ログインは「準備中」になる (CI や設定前の環境でも動くように)。
 */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}
