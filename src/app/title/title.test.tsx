import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Intro, INTRO_MS } from "./Intro";
import { TitleMenu } from "./TitleMenu";

beforeEach(() => {
  sessionStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const intro = () => screen.queryByRole("button", { name: /タップで飛ばす/ });

test("ログは数秒で消え、同じタブでは二度と出ない", () => {
  render(<Intro />);
  expect(intro()).toBeTruthy();
  act(() => void vi.advanceTimersByTime(INTRO_MS));
  expect(intro()).toBeNull();

  cleanup();
  render(<Intro />);
  expect(intro()).toBeNull();
});

test("タップで飛ばせる", () => {
  render(<Intro />);
  fireEvent.click(intro()!);
  expect(intro()).toBeNull();
});

test("当直の画面ができるまで、ボタンは準備中と知らせる", () => {
  render(<TitleMenu />);
  fireEvent.click(screen.getByRole("button", { name: "はじめから" }));
  expect(screen.getByRole("status").textContent).toBe("当直の画面は準備中です。");
});
