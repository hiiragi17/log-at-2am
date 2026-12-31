import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { parseNight } from "./parse";
import samplePublic from "./sample/public.json";
import sampleSecret from "./sample/secret.json";

/*
 * 夜を読む。サーバーだけで使う (秘密キーと正解を扱う)。
 * 本物の夜は Supabase の nights (公開側) と night_answers (非公開側) にある。
 * 未設定の環境や、まだ夜を入れていない間は、作り物の見本を返す。
 */

/** テーブルがまだ無い時の PostgREST のエラー */
const NO_TABLE = "PGRST205";

/** version は公開側と正解側の中身から作る。どちらかを直すと変わる */
function withVersion(night: unknown, answers: unknown) {
  const parsed = parseNight(night, answers);
  const version = createHash("sha256").update(JSON.stringify(parsed)).digest("hex").slice(0, 16);
  return { ...parsed, version };
}

const sample = () => withVersion(samplePublic, sampleSecret);

export async function loadNight(no = 1) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return sample();

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const read = (table: "nights" | "night_answers") =>
    supabase.from(table).select("content").eq("night", no).maybeSingle();
  const [night, answers] = await Promise.all([read("nights"), read("night_answers")]);

  // SQL を流す前に鍵だけ入れても、当直画面が開くように、nights が無いのは行が無いのと同じに扱う
  const nightError = night.error?.code === NO_TABLE ? null : night.error;
  // 読めなかった時に見本へ切り替えると、問題と正解が食い違うので、失敗にする
  const error = nightError ?? answers.error;
  if (error) throw new Error(`夜 ${no} を読めない: ${error.message}`);

  if (!night.data && !answers.data) return sample();
  if (!night.data || !answers.data) {
    throw new Error(`夜 ${no} が片方しかない: ${night.data ? "night_answers" : "nights"} に行がない`);
  }
  return withVersion(night.data.content, answers.data.content);
}
