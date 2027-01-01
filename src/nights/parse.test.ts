// @vitest-environment node
import { expect, test } from "vitest";
import { parseNight } from "./parse";
import publicData from "./sample/public.json";
import secretData from "./sample/secret.json";

// どちらも作り物の見本
const data = () => structuredClone({ night: publicData, secret: secretData });
const parse = ({ night, secret }: { night: unknown; secret: unknown }) => parseNight(night, secret);

test("見本の夜は読める", () => {
  expect(parse(data()).night.items).toHaveLength(3);
});

// study (予習) は、なくてもよい
test.each(Object.keys(publicData).filter((k) => k !== "study"))("公開側に %s がないとエラー", (key) => {
  const d = data();
  delete (d.night as Record<string, unknown>)[key];
  expect(() => parse(d)).toThrow(key);
});

test.each(Object.keys(secretData))("非公開側に %s がないとエラー", (key) => {
  const d = data();
  delete (d.secret as Record<string, unknown>)[key];
  expect(() => parse(d)).toThrow(key);
});

test.each(["answers", "hints", "why"])("公開側に %s を書くとエラー", (key) => {
  const d = data();
  Object.assign(d.night, { [key]: (secretData as Record<string, unknown>)[key] });
  expect(() => parse(d)).toThrow(key);
});

test("予習はなくてもよいが、解けない予習はエラー", () => {
  const without = data();
  delete (without.night as Record<string, unknown>).study;
  expect(() => parse(without)).not.toThrow();

  const d = data();
  Object.assign((d.night as { study: object[] }).study[0]!, { max: 1 });
  expect(() => parse(d)).toThrow("解けない");
});

test("ない調べ先を指すとエラー", () => {
  const d = data();
  d.secret.answers["1"].evidence = ["nothing"];
  expect(() => parse(d)).toThrow("answers.1.evidence: nothing がない");
});

test("1つ目の場面の正解に、後から増える調べ先は使えない", () => {
  const d = data();
  d.secret.answers["1"].evidence = ["s4"];
  expect(() => parse(d)).toThrow("answers.1.evidence: s4 がない");
});

test("開けない調べ先はエラー", () => {
  const d = data();
  d.night.items[1]!.by = [];
  expect(() => parse(d)).toThrow("s2: start も by もないので開けない");
});

test.each([
  ["自分自身だけ", ["s2"]],
  ["2つ目の場面にしかない調べ先だけ", ["s4"]],
])("%s を条件にした調べ先は開けないのでエラー", (_, by) => {
  const d = data();
  d.night.items[1]!.by = by;
  expect(() => parse(d)).toThrow("s2: 1つ目の場面で開けない");
});

test("循環があっても、別の道で開ければよい", () => {
  const d = data();
  d.night.items[1]!.by = ["s2", "s1"];
  expect(() => parse(d)).not.toThrow();
});

test("2つ目の場面の調べ先も、開けなければエラー", () => {
  const d = data();
  const added = d.secret.stage2.items[1] as { start?: boolean; by?: string[] };
  added.start = false;
  added.by = ["s4"];
  expect(() => parse(d)).toThrow("s4: 2つ目の場面で開けない");
});

test("公開側と非公開側の両方の不足を、まとめて知らせる", () => {
  const d = data();
  delete (d.night as Record<string, unknown>).title;
  delete (d.secret as Record<string, unknown>).answers;
  expect(() => parse(d)).toThrow(/公開 title[\s\S]*非公開 answers/);
});

test("グラフの値と添字は、範囲の中だけ", () => {
  const d = data();
  Object.assign(d.night.items[0]!, { body: { type: "chart", values: [1, 20], max: 10, labels: [[6, "2:00"]] } });
  expect(() => parse(d)).toThrow(/values\.1: max を超えている[\s\S]*labels\.0: values の外を指している/);
});

test("調べ先の中身は、1つでも複数でも配列になる", () => {
  const d = data();
  const one = { type: "text", text: "見本" };
  Object.assign(d.night.items[0]!, { body: one });
  Object.assign(d.night.items[1]!, { body: [one, one] });
  expect(parse(d).night.items.map((i) => i.body.length).slice(0, 2)).toEqual([1, 2]);
  Object.assign(d.night.items[0]!, { body: [] });
  expect(() => parse(d)).toThrow("items.0.body");
});

test("回答で受け付けない長さの id はエラー", () => {
  const d = data();
  Object.assign(d.night.causes[0]!, { id: "a".repeat(65) });
  expect(() => parse(d)).toThrow("causes.0.id");
});

test("直した後の選択肢を書くと、2つ目の正解はその中から選ぶ", () => {
  const d = data();
  const stage2 = d.secret.stage2 as { causes?: { id: string; label: string }[] };
  stage2.causes = [
    { id: "later-1", label: "見本の原因1" },
    { id: "later-2", label: "見本の原因2" },
  ];
  expect(() => parse(d)).toThrow("answers.2.cause");
  d.secret.answers["2"].cause = "later-2";
  expect(() => parse(d)).not.toThrow();
});
