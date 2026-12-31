import { z } from "zod";

/*
 * 物語の1場面。上から順に1つずつ見せる。
 * 本文の {name} は、遊ぶ人の名前に置き換わる。
 */

export const text = z.string().min(1).max(400);

/** その場面で絵に起きること。書かなければ、前の人の並びのまま */
export const scene = z.enum(["door", "bristle", "erase", "leave", "return", "note"]).optional();

const line = z.discriminatedUnion("who", [
  // 登場人物のせりふ
  z.strictObject({
    who: z.enum(["you", "senpai", "tanaka", "support", "log"]),
    mood: z.enum(["calm", "smile", "sleepy", "surprise", "sad"]),
    text,
    scene,
  }),
  // 地の文、画面の記録、紙切れ
  z.strictObject({ who: z.enum(["narration", "record", "paper"]), text, scene }),
]);

export const storySchema = z.strictObject({
  title: text,
  lines: z.array(line).min(1).max(200),
});

export type Story = z.infer<typeof storySchema>;
export type Line = Story["lines"][number];
