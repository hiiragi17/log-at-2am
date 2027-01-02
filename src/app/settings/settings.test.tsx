import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Settings } from "./Settings";

vi.mock("../auth/actions", () => ({ signOut: vi.fn() }));
afterEach(cleanup);

test("姿の直しとログアウトができる", () => {
  render(<Settings email="player@example.com" />);
  expect(screen.getByRole("link", { name: "名前と見た目を変える" }).getAttribute("href")).toBe("/start?edit=1");
  expect(screen.getByRole("button", { name: "ログアウト" })).toBeTruthy();
});

test("ログインが未設定なら、ログアウトは出ない", () => {
  render(<Settings email={null} />);
  expect(screen.queryByRole("button", { name: "ログアウト" })).toBeNull();
});

test("音楽と効果音の大きさを、別々に選べる", () => {
  render(<Settings email={null} />);
  const music = within(screen.getByRole("group", { name: "音楽" }));
  fireEvent.click(music.getByRole("button", { name: "小" }));
  expect(music.getByRole("button", { name: "小" }).getAttribute("aria-pressed")).toBe("true");
  const effects = within(screen.getByRole("group", { name: "効果音" }));
  expect(effects.getByRole("button", { name: "ふつう" }).getAttribute("aria-pressed")).toBe("true");
});
