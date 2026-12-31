// @vitest-environment node
import { expect, test, vi } from "vitest";
import { requireUser } from "./auth";

const createClient = vi.hoisted(() => vi.fn());
vi.mock("./server", () => ({ createClient }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

const clientWith = (claims: unknown) => ({ auth: { getClaims: async () => ({ data: claims ? { claims } : null }) } });

test("ログインしていなければ、トップへ戻す", async () => {
  createClient.mockResolvedValue(clientWith(null));
  await expect(requireUser()).rejects.toThrow("redirect:/?login=required");
});

test("ログイン中は本人を返し、未設定の環境は null", async () => {
  createClient.mockResolvedValue(clientWith({ sub: "u1", email: "player@example.com" }));
  expect(await requireUser()).toMatchObject({ userId: "u1", email: "player@example.com" });
  createClient.mockResolvedValue(null);
  expect(await requireUser()).toBeNull();
});
