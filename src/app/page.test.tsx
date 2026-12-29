import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Home from "./page";

const createClient = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({ createClient }));

afterEach(cleanup);

const clientWith = (email?: string) => ({
  auth: { getClaims: async () => ({ data: email ? { claims: { email } } : null }) },
});
const open = async (params: { login?: string; logout?: string } = {}) =>
  render(await Home({ searchParams: Promise.resolve(params) }));

test("Supabase の設定がなければ、ログインは準備中", async () => {
  createClient.mockResolvedValue(null);
  await open();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("ログは2時に鳴く");
  expect(screen.queryByRole("button", { name: /ログイン|ログアウト/ })).toBeNull();
  expect(screen.getByText("ログインは準備中です。")).toBeTruthy();
});

test("ログインしていなければ、ログインのボタンが出る", async () => {
  createClient.mockResolvedValue(clientWith());
  await open();
  expect(screen.getByRole("button", { name: "Google でログイン" })).toBeTruthy();
});

test("ログイン中は、ログアウトのボタンが出る", async () => {
  createClient.mockResolvedValue(clientWith("player@example.com"));
  await open();
  expect(screen.getByText("player@example.com でログイン中")).toBeTruthy();
  expect(screen.getByRole("button", { name: "ログアウト" })).toBeTruthy();
});

test("ログインに失敗したら知らせる", async () => {
  createClient.mockResolvedValue(clientWith());
  await open({ login: "failed" });
  expect(screen.getByRole("alert").textContent).toContain("ログインできませんでした");
});

test("サーバー側の失効に失敗しても、この端末はログアウトしたと知らせる", async () => {
  createClient.mockResolvedValue(clientWith());
  await open({ logout: "failed" });
  expect(screen.getByRole("alert").textContent).toContain("この端末ではログアウトしました");
});
