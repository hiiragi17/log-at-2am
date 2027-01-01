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

const night = (no: number, change = {}) => ({
  night: no,
  no: `第${no}夜`,
  title: `見本の題名${no}`,
  open: true,
  cleared: false,
  ...change,
});
const href = (name: string | RegExp) => screen.getByRole("link", { name }).getAttribute("href");

test("当直、ふりかえり、姿の直し、ログアウトができる", () => {
  render(<MyPage nights={[night(1), night(2, { open: false })]} email="player@example.com" />);
  expect(href(/第1夜.*当直へ/)).toBe("/night");
  // まだ開いていない夜は、題名もリンクも出さない
  expect(screen.queryByRole("link", { name: /第2夜/ })).toBeNull();
  expect(screen.queryByText(/見本の題名2/)).toBeNull();
  expect(screen.getByText(/前の夜を直すと開きます/)).toBeTruthy();
  expect(href(/プロローグ/)).toBe("/prologue");
  expect(href("先輩との研修")).toBe("/training");
  expect(href("名前と見た目を変える")).toBe("/start?edit=1");
  expect(screen.getByRole("button", { name: "ログアウト" })).toBeTruthy();
});

test("クリアした夜は、そう出る。ログインが未設定なら、ログアウトは出ない", () => {
  render(<MyPage nights={[night(1, { cleared: true }), night(2)]} email={null} />);
  expect(screen.getByRole("link", { name: /第1夜.*復旧ずみ/ })).toBeTruthy();
  expect(href(/第2夜/)).toBe("/night?n=2");
  expect(screen.queryByRole("button", { name: "ログアウト" })).toBeNull();
});
