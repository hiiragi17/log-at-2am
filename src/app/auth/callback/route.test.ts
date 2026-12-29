// @vitest-environment node
import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "./route";

const exchange = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession: exchange } }),
}));

beforeEach(() => exchange.mockReset());

const call = async (query: string) =>
  (await GET(new Request(`https://game.example/auth/callback${query}`))).headers.get("location");

test("code を交換できたらトップへ", async () => {
  exchange.mockResolvedValue({ error: null });
  expect(await call("?code=abc")).toBe("https://game.example/");
  expect(exchange).toHaveBeenCalledWith("abc");
});

test("交換に失敗したら失敗を知らせる", async () => {
  exchange.mockResolvedValue({ error: new Error("bad code") });
  expect(await call("?code=abc")).toBe("https://game.example/?login=failed");
});

test("code がなければ交換しない", async () => {
  expect(await call("?error=access_denied")).toBe("https://game.example/?login=failed");
  expect(exchange).not.toHaveBeenCalled();
});
