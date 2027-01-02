import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import type { Game } from "@/nights/schema";
import { Study } from "./Study";

const sfx = vi.fn();
vi.mock("@/lib/sound", () => ({ sfx: (name: string) => sfx(name) }));

afterEach(() => {
  cleanup();
  sfx.mockClear();
});

const common = { title: "見本の予習", say: "見本の前置き", learned: "見本の覚えたこと" };
const games: Game[] = [
  { ...common, type: "window", staff: 3, use: 4, wait: 3, max: 4 },
  { ...common, type: "lines", rounds: [{ lines: ["見本の行A", "見本の行B"], answer: 1, why: "見本の解説", miss: "見本の外れ" }] },
  {
    ...common,
    type: "multiply",
    factors: [
      { label: "数A", min: 1, max: 4, start: 4 },
      { label: "数B", min: 3, max: 3, start: 3 },
    ],
    limit: 7,
  },
];
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const done = () => screen.queryByText("できた！");
const disabled = (...names: string[]) => names.map((name) => screen.getByRole<HTMLButtonElement>("button", { name }).disabled);

test("3つの予習を順に解くと終わる", () => {
  const onDone = vi.fn();
  render(<Study games={games} onDone={onDone} />);

  press("店を開ける");
  expect(screen.getByText(/2人がエラー/)).toBeTruthy();
  expect(screen.getByRole("img", { name: "すぐ使えた店員1人、待った店員0人、エラーの店員2人。内訳は0秒待ち1人、4秒待ち1人、8秒待ち1人" })).toBeTruthy();
  expect(done()).toBeNull();
  press("窓口を増やす");
  expect(screen.getByText(/赤い線より後ろ/)).toBeTruthy();
  press("窓口を増やす");
  // 全員が待ちきれる数では線を引かないので、線の案内も出さない
  expect(screen.queryByText(/赤い線/)).toBeNull();
  press("店を開ける");
  // 正解したあとは、値を変えられない
  expect(disabled("窓口を減らす", "窓口を増やす", "店を開ける")).toEqual([true, true, true]);
  press("次の予習へ");

  press("見本の行A");
  expect(screen.getByRole("img", { name: /1行目を調べて、違いました/ })).toBeTruthy();
  expect(screen.getByText("見本の外れ")).toBeTruthy();
  expect(done()).toBeNull();
  press("見本の行B");
  press("次の予習へ");

  expect(screen.getByRole("img", { name: "数A4つ分のまとまりに、点が3個ずつ" })).toBeTruthy();
  press("確かめる");
  expect(screen.getByRole("img", { name: /5個があふれています/ })).toBeTruthy();
  expect(screen.getByText(/上限の7を超えています/)).toBeTruthy();
  expect(done()).toBeNull();
  press("数Aを減らす");
  press("数Aを減らす");
  press("確かめる");
  expect(disabled("数Aを減らす", "数Aを増やす", "確かめる")).toEqual([true, true, true]);
  press("予習を終える");
  expect(onDone).toHaveBeenCalledOnce();
});

test("いつでも飛ばせる", () => {
  const onDone = vi.fn();
  render(<Study games={games} onDone={onDone} />);
  press("予習を飛ばす");
  expect(onDone).toHaveBeenCalledOnce();
});

test("行選びは、外れと当たりで音が変わる", () => {
  const round = { lines: ["見本の行A", "見本の行B"], answer: 1, why: "見本の解説", miss: "見本の外れ" };
  render(<Study games={[{ ...common, type: "lines", rounds: [round, round] }]} onDone={() => {}} />);
  press("見本の行A");
  press("見本の行B");
  expect(sfx.mock.calls).toEqual([["miss"], ["right"]]);
});
