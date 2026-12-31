"use server";

import { z } from "zod";
import { requireUser } from "@/lib/supabase/auth";
import { loadTraining } from "@/story/load";

const input = z.strictObject({ version: z.string().max(64), step: z.number().int().nonnegative(), choice: z.string().max(64) });

// 画面を開いた後に研修が変わると、見ている問いと正解が食い違うので、判定せずに知らせる。
// 引数はブラウザから届くので、型を信じずに確かめる
export async function answerTraining(version: string, step: number, choice: string) {
  await requireUser();
  const request = input.parse({ version, step, choice });
  const training = await loadTraining();
  const question = training.steps[request.step]?.question;
  if (training.version !== request.version || !question) {
    return { ok: false, miss: "内容が変わりました。開き直してください。" } as const;
  }
  return question.answer === request.choice ? ({ ok: true } as const) : ({ ok: false, miss: question.miss } as const);
}
