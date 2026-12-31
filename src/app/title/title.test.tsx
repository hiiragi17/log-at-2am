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

/** matchMedia の代わり。set で、表示している間に設定を切り替える */
function stubMotion(reduced: boolean) {
  const media = Object.assign(new EventTarget(), { matches: reduced });
  vi.stubGlobal("matchMedia", () => media);
  return {
    set(next: boolean) {
      media.matches = next;
      act(() => void media.dispatchEvent(new Event("change")));
      wait(0.1);
    },
  };
}

/** canvas の代わり。塗った回数だけを数える */
function stubCanvas() {
  const fillRect = vi.fn();
  const context = new Proxy({ fillRect } as Record<string, unknown>, {
    get: (target, key: string) => target[key] ?? (() => {}),
    set: () => true,
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return fillRect;
}

const showsStill = () =>
  logAt(STILL).every((line) => screen.queryByText((_, el) => el?.textContent === line.text));

test("動きを減らす設定では、絵もログも描き直さない", () => {
  stubMotion(true);
  const fillRect = stubCanvas();
  render(<NightScene />);
  wait(0.1);
  const painted = fillRect.mock.calls.length;
  expect(painted).toBeGreaterThan(0);
  wait(5);
  expect(fillRect.mock.calls.length).toBe(painted);
  expect(showsStill()).toBe(true);
});

test("表示している間の設定の切り替えにも合わせる", () => {
  const motion = stubMotion(false);
  const fillRect = stubCanvas();
  render(<NightScene />);
  wait(1);
  motion.set(true);
  const painted = fillRect.mock.calls.length;
  wait(5);
  expect(fillRect.mock.calls.length).toBe(painted);
  expect(showsStill()).toBe(true);

  motion.set(false);
  wait(1);
  expect(fillRect.mock.calls.length).toBeGreaterThan(painted);
});

test("はじめからは名前を決める画面へ進み、つづきからは準備中と知らせる", () => {
  render(<TitleMenu />);
  expect(screen.getByRole("link", { name: "はじめから" }).getAttribute("href")).toBe("/start");
  fireEvent.click(screen.getByRole("button", { name: "つづきから" }));
  expect(screen.getByRole("status").textContent).toBe("記録の保存は準備中です。");
});
