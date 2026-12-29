// @vitest-environment node
import { expect, test, vi } from "vitest";
import { signOut } from "./actions";

const createClient = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({ createClient }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

const clientWith = (error: Error | null) => {
  const auth = { signOut: vi.fn(async () => ({ error })) };
  createClient.mockResolvedValue({ auth });
  return auth;
};

test("この端末だけログアウトする", async () => {
  const auth = clientWith(null);
  await expect(signOut()).rejects.toThrow(/^redirect:\/$/);
  expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
});

test("失効に失敗したら知らせる", async () => {
  clientWith(new Error("fake"));
  await expect(signOut()).rejects.toThrow("redirect:/?logout=failed");
});
