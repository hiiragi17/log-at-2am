import { cutName, NAME_MAX, parseProfile, type Profile } from "./profile";
import { createAdminClient } from "./supabase/admin";
import type { User } from "./supabase/auth";

/*
 * 本人の記録 (profiles と progress)。サーバーだけで使う。
 * ログイン中の本人の権限で読み書きするので、ほかの人の行には触れられない (RLS)。
 * クリアの記録だけは本人に書かせず、サーバーの権限で書く。
 */

/** 名前が空の時に入れる呼び名。表の name は空にできない */
const NO_NAME = "あなた";

/** 表の上限は20 (コードポイント)。絵文字をつなげた名前は、文字の途中で割らずに減らす */
function fitName(name: string) {
  let max = NAME_MAX;
  while (max > 0 && [...cutName(name.trim(), max)].length > 20) max -= 1;
  return cutName(name.trim(), max) || NO_NAME;
}

/** まだ保存していなければ null */
export async function loadSavedProfile({ supabase, userId }: User): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("name, avatar").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(`名前と見た目を読めない: ${error.message}`);
  if (!data) return null;
  // 「あなた」と名乗った人もいるので、空の名前かどうかは文字ではなく印で見る
  return parseProfile(JSON.stringify({ ...data.avatar, name: data.avatar?.noName ? "" : data.name }));
}

/** 値はブラウザから届くので、知っている値だけにしてから保存する */
export async function writeProfile({ supabase, userId }: User, input: unknown) {
  const { name, ...avatar } = parseProfile(JSON.stringify(input) ?? null);
  const { error } = await supabase
    .from("profiles")
    .upsert({
      user_id: userId,
      name: fitName(name),
      avatar: { ...avatar, noName: !name.trim() },
      updated_at: new Date().toISOString(),
    });
  if (error) console.error("名前と見た目を保存できない", error.message);
  return !error;
}

/** クリアした夜の番号 */
export async function loadCleared({ supabase, userId }: User) {
  const { data, error } = await supabase.from("progress").select("night, cleared_at").eq("user_id", userId);
  if (error) throw new Error(`記録を読めない: ${error.message}`);
  return data.filter((row) => row.cleared_at).map((row) => Number(row.night));
}

/** 夜は、前の夜をクリアすると開く */
export const isOpen = (night: number, cleared: number[]) =>
  night === 1 || cleared.includes(night - 1) || cleared.includes(night);

/** 保存に失敗しても、当直の結果は出す。保存できたかを返す */
export async function writeCleared({ userId }: User, night: number) {
  const admin = createAdminClient();
  if (!admin) {
    console.error("記録を保存できない: SUPABASE_SECRET_KEY がない");
    return false;
  }
  const now = new Date().toISOString();
  const { error } = await admin
    .from("progress")
    .upsert({ user_id: userId, night, cleared_at: now, updated_at: now }, { onConflict: "user_id,night" });
  if (error) console.error("記録を保存できない", error.message);
  return !error;
}
