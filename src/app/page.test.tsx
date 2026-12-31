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

const submits = () => screen.queryAllByRole("button").map((b) => b.textContent);

test("Supabase の設定がなければ、ログインせずに進める", async () => {
  createClient.mockResolvedValue(null);
  await open({ login: "required" });
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("ログは2時に鳴く");
  expect(screen.getByRole("link", { name: "はじめから" }).getAttribute("href")).toBe("/start");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("ログインしていなければ、「はじめから」と「つづきから」がログインになる", async () => {
  createClient.mockResolvedValue(clientWith());
  await open();
  expect(submits()).toEqual(["はじめから", "つづきから"]);
  expect(screen.queryByRole("link", { name: "はじめから" })).toBeNull();
  expect(screen.getByText("はじめる時に、Google でログインします。")).toBeTruthy();
});

test("ログイン中は、そのまま進める", async () => {
  createClient.mockResolvedValue(clientWith("player@example.com"));
  await open({ login: "required" });
  expect(screen.getByRole("link", { name: "はじめから" }).getAttribute("href")).toBe("/start");
  expect(screen.getByRole("link", { name: "つづきから" }).getAttribute("href")).toBe("/mypage");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("ログインが要る画面から戻された時は、知らせる", async () => {
  createClient.mockResolvedValue(clientWith());
  await open({ login: "required" });
  expect(screen.getByRole("alert").textContent).toContain("ログインが必要です");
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
