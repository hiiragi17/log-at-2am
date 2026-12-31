import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";
import samplePrologue from "./sample/prologue.json";
import sampleTraining from "./sample/training.json";
import { storySchema } from "./schema";
import { trainingSchema } from "./training";

/*
 * 物語を読む。サーバーだけで使う (秘密キーを扱う)。
 * 本物は Supabase の stories にある。未設定の環境や、まだ入れていない間は、作り物の見本を返す。
 */

/** テーブルがまだ無い時の PostgREST のエラー */
const NO_TABLE = "PGRST205";

async function loadStory<T>(id: string, schema: z.ZodType<T>, sample: unknown): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return schema.parse(sample);

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.from("stories").select("content").eq("id", id).maybeSingle();
  if (error && error.code !== NO_TABLE) throw new Error(`物語 ${id} を読めない: ${error.message}`);
  return schema.parse(data ? data.content : sample);
}

export const loadPrologue = () => loadStory("prologue", storySchema, samplePrologue);

/**
 * 研修。正解を含むので、ブラウザには publicTraining を通して渡す。
 * version は中身から作る。どこかを直すと変わる
 */
export async function loadTraining() {
  const training = await loadStory("training", trainingSchema, sampleTraining);
  const version = createHash("sha256").update(JSON.stringify(training)).digest("hex").slice(0, 16);
  return { ...training, version };
}
