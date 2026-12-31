"use server";

import { writeCleared } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";
import { loadNight } from "@/nights/load";
import { answerInput, hintInput, judge, pickHint, type AnswerInput, type HintInput } from "./judge";

// 画面を開いた後に夜が変わると、見ている問題と正解が食い違うので、判定せずに知らせる。
// 引数はブラウザから届くので、型を信じずに確かめる
export async function submitAnswer(version: string, input: AnswerInput) {
  const user = await requireUser();
  const answer = answerInput.parse(input);
  const night = await loadNight();
  if (night.version !== version) return { kind: "stale" } as const;
  const verdict = judge(night.secret, answer);
  if (verdict.kind !== "cleared") return verdict;
  return { ...verdict, saved: user ? await writeCleared(user, 1) : true };
}

/** 夜が変わっていたら null */
export async function askHint(version: string, input: HintInput) {
  await requireUser();
  const request = hintInput.parse(input);
  const night = await loadNight();
  return night.version === version ? pickHint(night.secret, request) : null;
}
