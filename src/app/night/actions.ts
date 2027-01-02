"use server";

import { revalidatePath } from "next/cache";
import { writeCleared } from "@/lib/records";
import { loadNight } from "@/nights/load";
import { answerInput, hintInput, judge, pickHint, type AnswerInput, type HintInput } from "./judge";
import { requireNight } from "./open";

// 画面を開いた後に夜が変わると、見ている問題と正解が食い違うので、判定せずに知らせる。
// 引数はブラウザから届くので、型を信じずに確かめる
export async function submitAnswer(no: number, version: string, input: AnswerInput) {
  const user = await requireNight(no);
  const answer = answerInput.parse(input);
  const night = await loadNight(no);
  if (night?.version !== version) return { kind: "stale" } as const;
  const verdict = judge(night.secret, answer);
  if (verdict.kind !== "cleared") return verdict;
  const saved = user ? await writeCleared(user, no) : true;
  // ブラウザの戻るでマイページを開いても、次の夜が開いて見えるように、覚えている画面を捨てさせる
  if (saved) revalidatePath("/mypage");
  return { ...verdict, saved };
}

/** 夜が変わっていたら null */
export async function askHint(no: number, version: string, input: HintInput) {
  await requireNight(no);
  const request = hintInput.parse(input);
  const night = await loadNight(no);
  return night?.version === version ? pickHint(night.secret, request) : null;
}
