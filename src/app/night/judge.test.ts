import { expect, test } from "vitest";
import { nightSecretSchema } from "@/nights/schema";
import sample from "@/nights/sample/secret.json";
import { submitAnswer } from "./actions";
import { judge, pickHint, type AnswerInput } from "./judge";
import { score } from "./dutyState";

// 中身は作り物の見本の夜
const secret = nightSecretSchema.parse(sample);
const right: AnswerInput = { stage: 1, cause: "c1", fix: "f1", evidence: "s1", old: false };

test("原因、直し方、根拠の順に外れを返す", () => {
  expect(judge(secret, { ...right, cause: "c2" })).toMatchObject({ kind: "miss", step: "cause" });
  expect(judge(secret, { ...right, fix: "f2" })).toMatchObject({ kind: "miss", step: "fix" });
  expect(judge(secret, { ...right, evidence: "s3" })).toMatchObject({ kind: "weak" });
  expect(judge(secret, { ...right, old: true })).toMatchObject({ kind: "weak", why: expect.stringContaining("直す前") });
});

test("解説の無い id は other を返す", () => {
  expect(judge(secret, { ...right, cause: "toString" })).toMatchObject({ why: secret.why.cause.other });
});

test("外れの返事に、直した後の中身や解説を含めない", () => {
  const text = JSON.stringify(judge(secret, { ...right, cause: "c2" }));
  expect(text).not.toContain(secret.stage2.banner.text);
  expect(text).not.toContain(secret.clear.story);
});

test("1つ目の正解で2つ目の場面、2つ目の正解で解説", () => {
  expect(judge(secret, right)).toMatchObject({ kind: "fixed" });
  expect(judge(secret, { ...right, stage: 2, evidence: "s4" })).toMatchObject({
    kind: "cleared",
    clear: { story: secret.clear.story },
  });
});

test("まだ調べていない所のヒントを先に出す", () => {
  expect(pickHint(secret, { stage: 1, seen: [] })).toBe(secret.hints[1][0]!.text);
  expect(pickHint(secret, { stage: 1, seen: ["s1"] })).toBe(secret.hints[1][1]!.text);
});

test("形のおかしい引数は受け付けない", async () => {
  await expect(submitAnswer(1, "v", { ...right, stage: 3 as 1 })).rejects.toThrow();
});

test("点数は間違い、裏づけ不足、ヒントの回数だけで下がる", () => {
  expect([score({ wrong: 0, hints: 0 }), score({ wrong: 1, weak: 1, hints: 1 }), score({ wrong: 9, weak: 0, hints: 0 })]).toEqual([
    { points: 100, rank: "S" },
    { points: 75, rank: "A" },
    { points: 10, rank: "C" },
  ]);
});

test("夜明けの会話に紙切れの行がなければ、紙切れを最後に足す", () => {
  const talk = (s: typeof secret) => {
    const verdict = judge(s, { ...right, stage: 2, evidence: "s4" });
    return verdict.kind === "cleared" ? verdict.clear.talk : [];
  };
  expect(talk(secret)).toEqual([...secret.clear.talk, { who: "page", text: secret.clear.page }]);

  const written = { ...secret, clear: { ...secret.clear, talk: [{ who: "page", text: "見本の紙切れ" }] } };
  expect(talk(written)).toEqual(written.clear.talk);
});
