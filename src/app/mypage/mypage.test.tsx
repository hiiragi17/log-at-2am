import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MyPage } from "./MyPage";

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

test("当直とふりかえりをタブで切り替え、設定は歯車から開く", () => {
  render(<MyPage nights={[night(1), night(2, { open: false })]} />);
  expect(href(/第1夜.*当直へ/)).toBe("/night");
  expect(href(/先輩との研修/)).toBe("/training");
  // まだ開いていない夜は、題名もリンクも出さない
  expect(screen.queryByRole("link", { name: /第2夜/ })).toBeNull();
  expect(screen.queryByText(/見本の題名2/)).toBeNull();
  expect(screen.getByText(/前の夜を直すと開きます/)).toBeTruthy();
  expect(href("設定")).toBe("/settings");
  expect(screen.queryByRole("link", { name: /プロローグ/ })).toBeNull();

  fireEvent.click(screen.getByRole("tab", { name: "ふりかえる" }));
  expect(href(/プロローグ/)).toBe("/prologue?from=mypage");
  // ふりかえるは物語だけ。研修は当直の方にある
  expect(screen.queryByRole("link", { name: /研修/ })).toBeNull();
  expect(screen.queryByRole("link", { name: /第1夜/ })).toBeNull();
});

test("クリアした夜は、そう出る", () => {
  render(<MyPage nights={[night(1, { cleared: true }), night(2)]} />);
  expect(screen.getByRole("link", { name: /第1夜.*復旧ずみ/ })).toBeTruthy();
  expect(href(/第2夜/)).toBe("/night?n=2");
  // ふりかえるには、復旧した夜の物語だけが並ぶ
  fireEvent.click(screen.getByRole("tab", { name: "ふりかえる" }));
  expect(href(/第1夜.*の物語/)).toBe("/replay?n=1");
  expect(screen.queryByRole("link", { name: /第2夜.*の物語/ })).toBeNull();
});

test("タブは左右キーで移れて、Tab キーで止まるのは選んでいる1つだけ", () => {
  render(<MyPage nights={[night(1)]} />);
  const tab = (name: string) => screen.getByRole("tab", { name });
  expect([tab("当直").tabIndex, tab("ふりかえる").tabIndex]).toEqual([0, -1]);

  for (const [from, key, to] of [
    ["当直", "ArrowRight", "ふりかえる"],
    ["ふりかえる", "ArrowRight", "当直"],
    ["当直", "ArrowLeft", "ふりかえる"],
  ] as const) {
    fireEvent.keyDown(tab(from), { key });
    expect(tab(to).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(tab(to));
    expect([tab(from).tabIndex, tab(to).tabIndex]).toEqual([-1, 0]);
  }
});

test("別のタブで進めたら、つづきの時刻も合わせる", () => {
  render(<MyPage nights={[night(1)]} />);
  expect(screen.getByRole("link", { name: /第1夜.*当直へ/ })).toBeTruthy();
  localStorage.setItem("night:local:1", JSON.stringify({ format: 1, progress: { briefed: true, state: { minutes: 30 } } }));
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "night:local:1" }));
  });
  expect(screen.getByRole("link", { name: /第1夜.*つづきから \(02:30\)/ })).toBeTruthy();
  localStorage.clear();
});
