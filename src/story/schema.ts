import { z } from "zod";

/*
 * 物語の1場面。上から順に1つずつ見せる。
 * 本文の {name} は、遊ぶ人の名前に置き換わる。
 */

const text = z.string().min(1).max(400);

const line = z.discriminatedUnion("who", [
  // 登場人物のせりふ
  z.strictObject({
    who: z.enum(["you", "senpai", "tanaka", "support", "log"]),
    mood: z.enum(["calm", "smile", "sleepy", "surprise", "sad"]),
    text,
  }),
  // 地の文、画面の記録、紙切れ
  z.strictObject({ who: z.enum(["narration", "record", "paper"]), text }),
]);

export const storySchema = z.strictObject({
  title: text,
  lines: z.array(line).min(1).max(200),
});

export type Story = z.infer<typeof storySchema>;
export type Line = Story["lines"][number];
