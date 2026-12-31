"use server";

import { z } from "zod";
import { loadTraining } from "@/story/load";

const input = z.strictObject({ step: z.number().int().nonnegative(), choice: z.string().max(64) });

// 引数はブラウザから届くので、型を信じずに確かめる
export async function answerTraining(step: number, choice: string) {
  const request = input.parse({ step, choice });
  const question = (await loadTraining()).steps[request.step]?.question;
  if (!question) return { ok: false, miss: "内容が変わりました。開き直してください。" } as const;
  return question.answer === request.choice ? ({ ok: true } as const) : ({ ok: false, miss: question.miss } as const);
}
