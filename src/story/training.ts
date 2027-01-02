import { z } from "zod";
import { block } from "@/nights/schema";
import { scene, text } from "./schema";

/*
 * 先輩との研修。1歩ずつ、先輩の話と画面を見て、次の手を選ぶ。点数は付かない。
 * 正解 (answer) と外した時の言葉 (miss) はサーバーだけが持つ。
 */

const id = z.string().regex(/^[a-z0-9-]+$/).max(64);

const question = z
  .strictObject({
    text,
    choices: z.array(z.strictObject({ id, label: text })).min(2),
    answer: id,
    miss: text,
  })
  .refine(({ choices, answer }) => choices.some((c) => c.id === answer), { message: "answer が choices にない" });

const step = z.strictObject({
  say: text,
  mood: z.enum(["calm", "smile", "sleepy", "surprise", "sad"]).default("calm"),
  show: z.array(block).default([]),
  scene,
  question: question.optional(),
});

export const trainingSchema = z
  .strictObject({
    title: text,
    steps: z.array(step).min(1).max(50),
    /** 画面に出てくる言葉の、一言の説明。なくてもよい */
    terms: z.array(z.strictObject({ word: text, note: text })).optional(),
  })
  // 問いの無い歩は先へ進む手段が無いので、最後だけに置ける
  .refine(({ steps }) => steps.every((s, i) => !!s.question === i < steps.length - 1), {
    message: "問いは、最後の歩のほかの全部に付ける",
  });

export type Training = z.infer<typeof trainingSchema>;

/** ブラウザに渡す形。正解と、外した時の言葉を落とす */
export function publicTraining({ title, steps, terms }: Training) {
  return {
    title,
    ...(terms && { terms }),
    steps: steps.map(({ question, ...rest }) => ({
      ...rest,
      question: question && { text: question.text, choices: question.choices },
    })),
  };
}

export type PublicTraining = ReturnType<typeof publicTraining>;
