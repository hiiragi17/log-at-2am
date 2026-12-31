"use server";

import { loadNight } from "@/nights/load";
import { answerInput, hintInput, judge, pickHint, type AnswerInput, type HintInput } from "./judge";

// 画面を開いた後に夜が入れ替わると、見ている問題と正解が食い違うので、判定せずに知らせる。
// 引数はブラウザから届くので、型を信じずに確かめる
export async function submitAnswer(nightId: string, input: AnswerInput) {
  const answer = answerInput.parse(input);
  const { night, secret } = await loadNight();
  return night.id === nightId ? judge(secret, answer) : ({ kind: "stale" } as const);
}

/** 夜が入れ替わっていたら null */
export async function askHint(nightId: string, input: HintInput) {
  const request = hintInput.parse(input);
  const { night, secret } = await loadNight();
  return night.id === nightId ? pickHint(secret, request) : null;
}
