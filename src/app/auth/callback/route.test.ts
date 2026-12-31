// @vitest-environment node
import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "./route";

const exchange = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession: exchange } }),
}));

beforeEach(() => exchange.mockReset());

const call = async (query: string, cookie = "") =>
  (await GET(new Request(`https://game.example/auth/callback${query}`, { headers: { cookie } }))).headers.get("location");

test("code を交換できたら、覚えた画面へ", async () => {
  exchange.mockResolvedValue({ error: null });
  expect(await call("?code=abc", "a=1; after-login=%2Fstart")).toBe("https://game.example/start");
  expect(exchange).toHaveBeenCalledWith("abc");
});

test("覚えた画面が無いか、知らない値なら、マイページへ", async () => {
  exchange.mockResolvedValue({ error: null });
  expect(await call("?code=abc")).toBe("https://game.example/mypage");
  expect(await call("?code=abc", "after-login=https%3A%2F%2Fevil.example")).toBe("https://game.example/mypage");
});

test("交換に失敗したら失敗を知らせる", async () => {
  exchange.mockResolvedValue({ error: new Error("bad code") });
  expect(await call("?code=abc")).toBe("https://game.example/?login=failed");
});

test("code がなければ交換しない", async () => {
  expect(await call("?error=access_denied")).toBe("https://game.example/?login=failed");
  expect(exchange).not.toHaveBeenCalled();
});
