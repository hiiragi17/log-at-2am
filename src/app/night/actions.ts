"use server";

import { parseNight } from "@/nights/parse";
import publicData from "@/nights/sample/public.json";
import secretData from "@/nights/sample/secret.json";
import { answerInput, hintInput, judge, pickHint, type AnswerInput, type HintInput } from "./judge";

// 今は作り物の見本の夜だけ。本物の夜は Supabase から読む形にする (#9)
const { secret } = parseNight(publicData, secretData);

// 引数はブラウザから届くので、型を信じずに確かめる
export async function submitAnswer(input: AnswerInput) {
  return judge(secret, answerInput.parse(input));
}

export async function askHint(input: HintInput) {
  return pickHint(secret, hintInput.parse(input));
}
