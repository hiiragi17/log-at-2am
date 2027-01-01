// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { defaultProfile } from "./profile";
import { isOpen, loadSavedProfile, writeCleared, writeProfile } from "./records";
import type { User } from "./supabase/auth";

const adminUpsert = vi.fn(async () => ({ error: null }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ from: () => ({ upsert: adminUpsert }) }) }));
afterEach(() => vi.unstubAllEnvs());

const userWith = (row: unknown = null) => {
  const upsert = vi.fn(async () => ({ error: null }));
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: row, error: null }) };
  const user = { userId: "u1", email: "", supabase: { from: () => ({ ...query, upsert }) } } as unknown as User;
  return { user, upsert };
};

test("知っている値だけを保存し、空の名前は「あなた」にする", async () => {
  const { user, upsert } = userWith();
  expect(await writeProfile(user, { name: " ", style: "x", extra: "y".repeat(5000) })).toBe(true);
  const { name, ...avatar } = defaultProfile;
  expect(name).toBe("");
  expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "u1", name: "あなた", avatar: { ...avatar, noName: true } }));
});

test("表に入らないほど長い名前は、文字の途中で割らずに減らす", async () => {
  const { user, upsert } = userWith();
  await writeProfile(user, { name: "👨‍👩‍👧‍👦".repeat(8) });
  expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ name: "👨‍👩‍👧‍👦".repeat(2) }));
});

test("保存した姿を読む。無ければ null", async () => {
  expect(await loadSavedProfile(userWith().user)).toBeNull();
  const saved = await loadSavedProfile(userWith({ name: "あなた", avatar: { style: "bob", noName: true } }).user);
  expect(saved).toEqual({ ...defaultProfile, style: "bob" });
  const named = await loadSavedProfile(userWith({ name: "あなた", avatar: { noName: false } }).user);
  expect(named?.name).toBe("あなた");
});

test("夜は、前の夜をクリアすると開く", () => {
  expect(isOpen(1, [])).toBe(true);
  expect(isOpen(2, [])).toBe(false);
  expect(isOpen(2, [1])).toBe(true);
  expect(isOpen(3, [1])).toBe(false);
});

test("クリアの記録は、本人の権限ではなくサーバーの権限で書く", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_SECRET_KEY", "dummy");
  const { user, upsert } = userWith();
  expect(await writeCleared(user, 2)).toBe(true);
  expect(adminUpsert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "u1", night: 2 }), { onConflict: "user_id,night" });
  expect(upsert).not.toHaveBeenCalled();
});

test("秘密キーがなければ、保存できなかったと返す", async () => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(await writeCleared(userWith().user, 1)).toBe(false);
});
