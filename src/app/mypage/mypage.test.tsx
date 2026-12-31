import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MyPage } from "./MyPage";

vi.mock("../auth/actions", () => ({ signOut: vi.fn() }));
// jsdom は canvas を描けない
beforeEach(() => void vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const href = (name: string | RegExp) => screen.getByRole("link", { name }).getAttribute("href");

test("当直、ふりかえり、姿の直し、ログアウトができる", () => {
  render(<MyPage cleared={false} email="player@example.com" />);
  expect(screen.getByText("第1夜: まだ")).toBeTruthy();
  expect(href("第1夜の当直へ")).toBe("/night");
  expect(href(/プロローグ/)).toBe("/prologue");
  expect(href("先輩との研修")).toBe("/training");
  expect(href("名前と見た目を変える")).toBe("/start?edit=1");
  expect(screen.getByRole("button", { name: "ログアウト" })).toBeTruthy();
});

test("クリアした夜は、そう出る。ログインが未設定なら、ログアウトは出ない", () => {
  render(<MyPage cleared email={null} />);
  expect(screen.getByText("第1夜: 復旧ずみ")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "ログアウト" })).toBeNull();
});
