"use server";

import { loadNight } from "@/nights/load";
import { answerInput, hintInput, judge, pickHint, type AnswerInput, type HintInput } from "./judge";

// 画面を開いた後に夜が変わると、見ている問題と正解が食い違うので、判定せずに知らせる。
// 引数はブラウザから届くので、型を信じずに確かめる
export async function submitAnswer(version: string, input: AnswerInput) {
  const answer = answerInput.parse(input);
  const night = await loadNight();
  return night.version === version ? judge(night.secret, answer) : ({ kind: "stale" } as const);
}

/** 夜が変わっていたら null */
export async function askHint(version: string, input: HintInput) {
  const request = hintInput.parse(input);
  const night = await loadNight();
  return night.version === version ? pickHint(night.secret, request) : null;
}
