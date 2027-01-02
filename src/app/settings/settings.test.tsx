import { cleanup, render, screen } from "@testing-library/react";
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
