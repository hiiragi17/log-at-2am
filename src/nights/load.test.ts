// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { loadNight } from "./load";
import samplePublic from "./sample/public.json";
import sampleSecret from "./sample/secret.json";

type Result = { data: { content: unknown } | null; error: { code: string; message: string } | null };
let tables: Record<string, Result>;

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (table: string) => ({ select: () => ({ eq: () => ({ maybeSingle: async () => tables[table] }) }) }),
  }),
}));

// DB の中身も作り物。見本と見分けられるように題名を変える
const row = (content: unknown): Result => ({ data: { content }, error: null });
const none: Result = { data: null, error: null };
const failed = (code: string): Result => ({ data: null, error: { code, message: "失敗" } });
const stored = () => ({ nights: row({ ...samplePublic, title: "DB の見本" }), night_answers: row(sampleSecret) });

beforeEach(() => {
  tables = stored();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_SECRET_KEY", "dummy");
});
afterEach(() => vi.unstubAllEnvs());

const title = async () => (await loadNight())?.night.title;

test("DB の夜を読む", async () => {
  expect(await title()).toBe("DB の見本");
});

test.each(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"])("%s がなければ見本", async (name) => {
  vi.stubEnv(name, "");
  expect(await title()).toBe(samplePublic.title);
});

test("夜を入れる前と、テーブルを作る前は見本", async () => {
  tables = { nights: none, night_answers: none };
  expect(await title()).toBe(samplePublic.title);
  tables = { nights: failed("PGRST205"), night_answers: none };
  expect(await title()).toBe(samplePublic.title);
});

test("片方だけの時や、読めない時は失敗にする", async () => {
  tables.night_answers = none;
  await expect(loadNight()).rejects.toThrow("night_answers に行がない");
  tables = { ...stored(), nights: none };
  await expect(loadNight()).rejects.toThrow("nights に行がない");
  tables = { ...stored(), night_answers: failed("500") };
  await expect(loadNight()).rejects.toThrow("読めない");
  tables = { nights: failed("PGRST205"), night_answers: failed("500") };
  await expect(loadNight()).rejects.toThrow("読めない");
  tables = { nights: failed("PGRST205"), night_answers: row(sampleSecret) };
  await expect(loadNight()).rejects.toThrow("nights に行がない");
});

test("DB の中身の形がおかしければ失敗にする", async () => {
  tables.nights = row({ ...samplePublic, answers: {} });
  await expect(loadNight()).rejects.toThrow("形がおかしい");
});

test("同じ id でも、公開側か正解側を直すと version が変わる", async () => {
  const before = (await loadNight())!.version;
  expect((await loadNight())!.version).toBe(before);
  tables.nights = row({ ...samplePublic, title: "直した見本" });
  const edited = (await loadNight())!.version;
  expect(edited).not.toBe(before);
  tables.night_answers = row({ ...sampleSecret, clear: { ...sampleSecret.clear, story: "直した解説" } });
  expect((await loadNight())!.version).not.toBe(edited);
});

test("入れていない夜は null", async () => {
  tables = { nights: none, night_answers: none };
  expect(await loadNight(2)).toBeNull();
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  expect(await loadNight(2)).toBeNull();
});
