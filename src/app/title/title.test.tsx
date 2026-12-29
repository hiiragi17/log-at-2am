import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { NightScene } from "./NightScene";
import { logAt, LOOP, STILL } from "./scene";
import { TitleMenu } from "./TitleMenu";

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom は canvas を描けない
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const wait = (seconds: number) => act(() => void vi.advanceTimersByTime(seconds * 1000));

test("ログは直近の3行だけを出す", () => {
  expect(logAt(0)).toEqual([]);
  expect(logAt(LOOP - 0.1).map((line) => line.text.slice(0, 8))).toEqual(["02:00:00", "02:00:03", "02:00:09"]);
});

test("時間が進むとログが流れる", () => {
  render(<NightScene />);
  expect(screen.queryByText(/door: open/)).toBeNull();
  wait(4);
  expect(screen.getByText(/door: open/)).toBeTruthy();
});

test("動きを減らす設定では、1枚の絵で止まる", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  render(<NightScene />);
  wait(0.1);
  const shown = () => logAt(STILL).every((line) => screen.queryByText((_, el) => el?.textContent === line.text));
  expect(shown()).toBe(true);
  wait(5);
  expect(shown()).toBe(true);
});

test("当直の画面ができるまで、ボタンは準備中と知らせる", () => {
  render(<TitleMenu />);
  fireEvent.click(screen.getByRole("button", { name: "はじめから" }));
  expect(screen.getByRole("status").textContent).toBe("当直の画面は準備中です。");
});
