import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Intro, INTRO_MS } from "./Intro";
import { markSeenScript, SEEN } from "./intro-seen";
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

test("Tab で裏の画面へ移ると終わる", () => {
  render(
    <>
      <Intro />
      <TitleMenu />
    </>,
  );
  fireEvent.blur(intro()!);
  expect(intro()).toBeTruthy(); // 別のアプリへ移っただけなら続ける
  act(() => screen.getByRole("button", { name: "はじめから" }).focus());
  expect(intro()).toBeNull();
});

test("見たタブでは、hydration の前に隠すための印が付く", () => {
  const marked = () => document.documentElement.hasAttribute("data-intro-seen");
  new Function(markSeenScript)();
  expect(marked()).toBe(false);
  sessionStorage.setItem(SEEN, "1");
  new Function(markSeenScript)();
  expect(marked()).toBe(true);
  document.documentElement.removeAttribute("data-intro-seen");
});

test("当直の画面ができるまで、ボタンは準備中と知らせる", () => {
  render(<TitleMenu />);
  fireEvent.click(screen.getByRole("button", { name: "はじめから" }));
  expect(screen.getByRole("status").textContent).toBe("当直の画面は準備中です。");
});
