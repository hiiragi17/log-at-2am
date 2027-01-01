import { z } from "zod";
import type { NightSecret } from "@/nights/schema";

/*
 * 正解との照合。サーバーだけで使う (呼ぶのは actions.ts)。
 * 返すのは、その時点で画面に出してよいものだけ。
 */

const stage = z.union([z.literal(1), z.literal(2)]);
const id = z.string().max(64);

export const answerInput = z.strictObject({
  stage,
  cause: id,
  fix: id,
  evidence: id,
  /** 根拠に選んだメモが、直す前の記録かどうか */
  old: z.boolean(),
});
export const hintInput = z.strictObject({ stage, seen: z.array(id).max(200) });

export type AnswerInput = z.infer<typeof answerInput>;
export type HintInput = z.infer<typeof hintInput>;

export type Verdict =
  | { kind: "miss"; step: "cause" | "fix"; why: string }
  | { kind: "weak"; why: string }
  | { kind: "fixed"; stage2: NightSecret["stage2"] }
  | { kind: "cleared"; clear: Pick<NightSecret["clear"], "story" | "takeaway" | "review" | "par" | "talk" | "line"> };

const OLD = "それは直す前の記録です。いまの状態が分かる手がかりを選びましょう。";

// 利用者が送った id で引くので、もとから在る名前 (toString など) は拾わない
const pick = (record: Record<string, string>, key: string) => (Object.hasOwn(record, key) ? record[key]! : record.other!);

/** 夜明けの会話に紙切れの行がなければ、最後に足す */
function withPaper(talk: NightSecret["clear"]["talk"], page: string) {
  return talk.some((line) => line.who === "page") ? talk : [...talk, { who: "page", text: page }];
}

export function judge(secret: NightSecret, input: AnswerInput): Verdict {
  const answer = secret.answers[input.stage];
  if (input.cause !== answer.cause) return { kind: "miss", step: "cause", why: pick(secret.why.cause, input.cause) };
  if (input.fix !== answer.fix) return { kind: "miss", step: "fix", why: pick(secret.why.fix, input.fix) };
  if (input.old) return { kind: "weak", why: OLD };
  if (!answer.evidence.includes(input.evidence)) return { kind: "weak", why: pick(secret.why.evidence, input.evidence) };
  if (input.stage === 1) return { kind: "fixed", stage2: secret.stage2 };
  const { story, takeaway, review, par, talk, line } = secret.clear;
  return { kind: "cleared", clear: { story, takeaway, review, par, talk: withPaper(talk, secret.clear.page), line } };
}

/** まだ調べていない所を指すヒントを先に出す。全部調べた後は、最後のヒント。 */
export function pickHint(secret: NightSecret, { stage, seen }: HintInput) {
  const hints = secret.hints[stage];
  return (hints.find((h) => h.item === null || !seen.includes(h.item)) ?? hints[hints.length - 1]!).text;
}
