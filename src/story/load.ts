import { createClient } from "@supabase/supabase-js";
import samplePrologue from "./sample/prologue.json";
import { storySchema } from "./schema";

/*
 * 物語を読む。サーバーだけで使う (秘密キーを扱う)。
 * 本物は Supabase の stories にある。未設定の環境や、まだ入れていない間は、作り物の見本を返す。
 */

/** テーブルがまだ無い時の PostgREST のエラー */
const NO_TABLE = "PGRST205";

const sample = () => storySchema.parse(samplePrologue);

export async function loadPrologue() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return sample();

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.from("stories").select("content").eq("id", "prologue").maybeSingle();
  if (error && error.code !== NO_TABLE) throw new Error(`プロローグを読めない: ${error.message}`);
  return data ? storySchema.parse(data.content) : sample();
}
