"use server";

import { loadNight } from "@/nights/load";
import { answerInput, hintInput, judge, pickHint, type AnswerInput, type HintInput } from "./judge";

// 引数はブラウザから届くので、型を信じずに確かめる
export async function submitAnswer(input: AnswerInput) {
  const answer = answerInput.parse(input);
  return judge((await loadNight()).secret, answer);
}

export async function askHint(input: HintInput) {
  const request = hintInput.parse(input);
  return pickHint((await loadNight()).secret, request);
}
