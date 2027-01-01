import { z } from "zod";

/*
 * 夜のデータの形。
 * NightPublic はブラウザに渡すもの、NightSecret はサーバーだけが持つもの。
 * どちらも知らない項目があるとエラーになる (正解を公開側に書いた時に気づける)。
 */

const text = z.string().min(1);
// 上限は、回答を受け付ける側 (src/app/night/judge.ts) と同じ
const id = z.string().regex(/^[a-z0-9-]+$/).max(64);
const minutes = z.number().int().positive();

/** 調べ先を開いた時の中身の1つ分。HTML は書かず、文字と数だけを持つ。 */
export const block = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("text"), text }),
  z.strictObject({ type: z.literal("chat"), from: text, time: text, text }),
  z.strictObject({ type: z.literal("terminal"), command: text, output: z.string() }),
  z.strictObject({
    type: z.literal("chart"),
    title: text.optional(),
    unit: text.optional(),
    values: z.array(z.number().nonnegative()).min(2),
    max: z.number().positive(),
    labels: z.array(z.tuple([z.number().int().nonnegative(), text])),
  }).superRefine(({ values, max, labels }, ctx) => {
    values.forEach((v, i) => {
      if (v > max) ctx.addIssue({ code: "custom", path: ["values", i], message: "max を超えている" });
    });
    labels.forEach(([index], i) => {
      if (index >= values.length) ctx.addIssue({ code: "custom", path: ["labels", i], message: "values の外を指している" });
    });
  }),
]);

/** 1つだけ書くか、上から順に並べる。読んだ後はいつも配列になる */
const body = z.preprocess((v) => (Array.isArray(v) ? v : [v]), z.array(block).min(1));

const item = z.strictObject({
  id,
  group: id,
  /** 最初から見える。ほかは by のどれかを調べると見える */
  start: z.boolean().default(false),
  by: z.array(id).default([]),
  cost: minutes,
  name: text,
  desc: text,
  body,
  memo: text,
});

const choice = z.strictObject({ id, label: text });
const banner = z.strictObject({ title: text, text });
const talkLine = z.strictObject({
  who: z.string(),
  text,
  mood: z.enum(["normal", "happy", "surprise", "panic", "sleepy", "sad"]).optional(),
});

export const nightPublicSchema = z.strictObject({
  id,
  no: text,
  title: text,
  theme: text,
  level: z.number().int().min(1).max(3),
  intro: text,
  banner,
  talk: z.array(talkLine).min(1),
  map: z.array(text).min(1),
  groups: z.array(z.strictObject({ id, title: text })).min(1),
  items: z.array(item).min(1),
  causes: z.array(choice).min(2),
  fixes: z.array(choice).min(2),
});

const answer = z.strictObject({ cause: id, fix: id, evidence: z.array(id).min(1) });
/** 外した時の解説。選択肢ごとに無ければ other を出す */
const why = z.record(z.string(), text).refine((r) => "other" in r, { message: "other の解説がない" });
const hint = z.strictObject({ item: id.nullable(), text });

export const nightSecretSchema = z.strictObject({
  id,
  answers: z.strictObject({ 1: answer, 2: answer }),
  /** 1つ目を直した後に渡すもの */
  stage2: z.strictObject({
    banner,
    change: z.strictObject({ did: text, symptom: text, message: text }),
    /** 同じ id の調べ先は中身を差し替え、新しい id は増える */
    items: z.array(item),
    /** 直した後に選択肢が変わる夜だけ書く。書くと、1つ目の選択肢とまるごと入れ替わる */
    causes: z.array(choice).min(2).optional(),
    fixes: z.array(choice).min(2).optional(),
  }),
  why: z.strictObject({ cause: why, fix: why, evidence: why }),
  hints: z.strictObject({ 1: z.array(hint).min(1), 2: z.array(hint).min(1) }),
  /** 解決した後に見せるもの */
  clear: z.strictObject({
    story: text,
    takeaway: text,
    review: z.array(z.strictObject({ /** 同じ見出しが続く所は、まとめて表示する */ section: text.optional(), items: z.array(id).min(1), name: text, why: text })).min(1),
    talk: z.array(talkLine).min(1),
    page: text,
    line: text,
    /** この分数までに直せば満点 */
    par: minutes,
  }),
});

export type NightPublic = z.infer<typeof nightPublicSchema>;
export type NightSecret = z.infer<typeof nightSecretSchema>;
