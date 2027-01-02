import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import samplePublic from "@/nights/sample/public.json";
import { parseNight } from "@/nights/parse";
import * as sound from "@/lib/sound";
import sampleSecret from "@/nights/sample/secret.json";
import { Duty } from "./Duty";
import { clock } from "./dutyState";
import NightPage from "./page";

// 中身は作り物の見本の夜。手元に鍵があっても、DB は読まない
// revalidatePath は、本物のリクエストの中でしか呼べない
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
});
afterEach(() => {
  // 片付けの途中でも保存が走るので、消すのは片付けた後
  cleanup();
  localStorage.clear();
  vi.unstubAllEnvs();
});

/** 夜を開いて、前の会話を飛ばす */
const skipTalk = () => {
  fireEvent.click(screen.getByRole("button", { name: /^(会話を飛ばす|現場へ向かう)$/ }));
  // 夜の前の会話の後は、予習も飛ばす
  const study = screen.queryByRole("button", { name: "予習を飛ばす" });
  if (study) fireEvent.click(study);
};
const open = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const time = () => screen.getByLabelText("ゲーム内の時刻").textContent;

test("調べると時間が進み、調べ先が増える", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  expect(time()).toBe("02:00");
  expect(screen.queryByRole("button", { name: /見本の手がかり2/ })).toBeNull();

  open(/見本の手がかり1/);
  expect(time()).toBe("02:02");
  expect(screen.getByRole("status").textContent).toContain("見本の手がかり2");

  open(/見本の手がかり2/);
  expect(time()).toBe("02:04");
});

test("開き直しても時間は進まない", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  open(/見本のグラフ/);
  expect(screen.getByRole("img", { name: /推移のグラフ/ })).toBeTruthy();
  open(/見本のグラフ/);
  expect(screen.queryByRole("img")).toBeNull();
  open(/見本のグラフ/);
  expect(time()).toBe("02:02");
});

test("夜の前の会話と調査中で、曲が変わる", async () => {
  const music = vi.spyOn(sound, "music");
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  expect(music.mock.calls.at(-1)).toEqual(["story"]);
  skipTalk();
  expect(music.mock.calls.at(-1)).toEqual(["tense"]);
  music.mockRestore();
});

test("手がかりの音は、書き留めた時だけ鳴る", async () => {
  const sfx = vi.spyOn(sound, "sfx");
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  open(/見本の手がかり1/);
  expect(sfx.mock.calls).toEqual([["found"]]);
  open(/見本の手がかり1/); // 閉じる
  open(/見本の手がかり1/); // 開き直す
  expect(sfx).toHaveBeenCalledTimes(1);
  open(/見本の手がかり2/);
  expect(sfx.mock.calls.at(-1)).toEqual(["get"]);
  sfx.mockRestore();
});

test("調べた内容はメモに残り、戻っても進み具合は変わらない", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  open(/見本の手がかり1/);
  open(/^メモ/);
  expect(screen.getByText("見本のメモ1")).toBeTruthy();
  open(/^調べる/);
  expect(time()).toBe("02:02");
  expect(screen.getByRole("button", { name: /見本の手がかり1.*確認済み/ })).toBeTruthy();
});

test("2つ目の場面の調べ先と正解は画面に出ない", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  expect(screen.queryByText("2つ目の場面の手がかり")).toBeNull();
});

const choose = (name: RegExp) => fireEvent.click(screen.getByRole("radio", { name }));

/** 原因、直し方、根拠を選んで反映する */
function answer(cause: RegExp, fix: RegExp, evidence: RegExp) {
  choose(cause);
  open(/^次へ/);
  choose(fix);
  open(/^次へ/);
  choose(evidence);
  open(/^反映する/);
}

test("外すとお客さんが離れ、2回直すと解説が出る", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  open(/見本の手がかり1/);
  open(/^原因を特定する/);
  choose(/見本の原因B/);
  open(/^次へ/);
  choose(/見本の直し方A/);
  open(/^次へ/);
  choose(/見本のメモ1/);
  open(/^反映する/);
  expect((await screen.findByRole("alert")).textContent).toContain("原因が違うようです");
  expect(screen.getByText("60")).toBeTruthy();
  expect(time()).toBe("02:07");

  // 原因の問いに戻る。直し方と根拠は選んだまま
  choose(/見本の原因A/);
  open(/^次へ/);
  open(/^次へ/);
  open(/^反映する/);
  expect(await screen.findByText("直った……？")).toBeTruthy();

  open(/^調査を続ける/);
  expect(screen.getByRole("button", { name: /見本の手がかり1.*更新 2分/ })).toBeTruthy();
  open(/2つ目の場面の手がかり/);
  open(/^原因を特定する/);
  answer(/見本の原因A/, /見本の直し方A/, /見本のメモ3/);
  // 夜明けの会話の後で、結果が出る
  expect(await screen.findByText("ここに解決後の会話が入ります。")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /^(会話を飛ばす|結果を見る)$/ }));
  expect(screen.getByText(/復旧/)).toBeTruthy();
  expect(screen.getByText("ここに起きていたことの解説が入ります。")).toBeTruthy();

  // 確認で断ると、結果の画面のまま
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  open(/もう一度/);
  expect(screen.getByRole("button", { name: /もう一度/ })).toBeTruthy();
  confirm.mockReturnValue(true);
  open(/もう一度/);
  confirm.mockRestore();
  expect(time()).toBe("02:00");
});

test("直す前の記録は根拠にならない", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  open(/見本の手がかり1/);
  open(/^原因を特定する/);
  answer(/見本の原因A/, /見本の直し方A/, /見本のメモ1/);
  fireEvent.click(await screen.findByRole("button", { name: /^調査を続ける/ }));
  open(/^原因を特定する/);
  answer(/見本の原因A/, /見本の直し方A/, /直す前/);
  expect((await screen.findByRole("alert")).textContent).toContain("直す前の記録");
  expect(screen.getByText("0")).toBeTruthy();
});

test("ヒントは3分進む。同じヒントでは進まない", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  open(/^ヒント/);
  expect((await screen.findByRole("status")).textContent).toContain("まず見本の手がかり1");
  expect(time()).toBe("02:03");
  open(/^ヒント/);
  await waitFor(() => expect(screen.getByRole("button", { name: /^ヒント/ })).toHaveProperty("disabled", false));
  expect(time()).toBe("02:03");
});

test("ヒントの返事を待つ間は、原因の特定に移れない", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  skipTalk();
  const diagnose = () => screen.getByRole("button", { name: "原因を特定する" });
  open(/^ヒント/);
  expect(diagnose()).toHaveProperty("disabled", true);
  await waitFor(() => expect(diagnose()).toHaveProperty("disabled", false));
});

test("時刻の表し方", () => {
  expect([clock(0), clock(59), clock(75)]).toEqual(["02:00", "02:59", "03:15"]);
});

test("開いた後に夜が変わっていたら、時間を進めずに知らせる", async () => {
  const { night } = parseNight(samplePublic, sampleSecret);
  render(<Duty no={1} night={night} version="old" />);
  skipTalk();
  open(/^ヒント/);
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("再読み込み"));
  expect(time()).toBe("02:00");
});

test("調べ先がまだ無い見出しには一言が出て、増えると消える", () => {
  const { night } = parseNight(samplePublic, sampleSecret);
  const hidden = night.items.find((i) => i.name.includes("見本の手がかり2"))!;
  const items = night.items.map((i) => (i === hidden ? { ...i, group: "later" } : i));
  const groups = [...night.groups, { id: "later", title: "あとで増える場所" }];
  render(<Duty no={1} night={{ ...night, items, groups }} version="v" />);
  skipTalk();
  const note = () => screen.queryByText(/調べると増えることがあります/);
  expect(note()).toBeTruthy();
  open(/見本の手がかり1/);
  expect(note()).toBeNull();
});

test("夜を開くと、まず前の会話が出て、その後に調べ先が出る", async () => {
  render(await NightPage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByText("ここに事件前の会話が入ります。")).toBeTruthy();
  expect(screen.queryByLabelText("ゲーム内の時刻")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "現場へ向かう" }));
  // 予習は時間に数えず、後から開き直せる
  expect(screen.getByRole("heading", { name: /見本の予習/ })).toBeTruthy();
  open(/^予習を飛ばす/);
  expect(time()).toBe("02:00");
  open(/^予習を開く/);
  open(/^予習を飛ばす/);
  expect(time()).toBe("02:00");
});
