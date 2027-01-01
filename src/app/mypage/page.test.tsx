import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Page from "./page";

const props = vi.fn();
vi.mock("./MyPage", () => ({ MyPage: (p: unknown) => (props(p), null) }));
vi.mock("@/lib/supabase/auth", () => ({ requireUser: async () => ({ userId: "u1", email: "" }) }));
vi.mock("@/lib/records", async (original) => ({
  ...(await original<typeof import("@/lib/records")>()),
  loadSavedProfile: async () => ({ name: "みほん" }),
  loadCleared: async () => [],
}));
vi.mock("@/nights/load", () => ({
  listNights: async () => [1, 2].map((n) => ({ night: n, no: `第${n}夜`, title: `見本の題名${n}` })),
}));
vi.mock("@/lib/SyncProfile", () => ({ SyncProfile: () => null }));
afterEach(cleanup);

test("まだ開いていない夜の題名は、ブラウザに渡さない", async () => {
  render(await Page());
  const { nights } = props.mock.lastCall![0] as { nights: { title: string; open: boolean }[] };
  expect(nights.map((n) => [n.title, n.open])).toEqual([
    ["見本の題名1", true],
    ["", false],
  ]);
});
