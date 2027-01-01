// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const me = "00000000-0000-0000-0000-00000000000a";
const other = "00000000-0000-0000-0000-00000000000b";
// ログインはしたが、まだ profiles の行がない人
const newcomer = "00000000-0000-0000-0000-00000000000c";

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(read("./supabase-stub.sql"));
  for (const file of readdirSync(new URL("../migrations", import.meta.url)).sort()) {
    await db.exec(read(`../migrations/${file}`));
  }
  // 中身は作り物
  await db.exec(`
    insert into auth.users values ('${me}'), ('${other}'), ('${newcomer}');
    insert into public.profiles (user_id, name) values ('${me}', 'わたし'), ('${other}', 'ほかの人');
    insert into public.progress (user_id, night, best_score) values ('${me}', 1, 10), ('${other}', 1, 90);
    insert into public.night_answers (night, content) values (1, '{"cause": "見本"}');
    insert into public.nights (night, content) values (1, '{"title": "見本"}');
    insert into public.stories (id, content) values ('prologue', '{"title": "見本"}');
  `);
}, 30_000);

afterAll(() => db.close());

// 各テストは、書き込みを残さないようにトランザクションの中で行う
beforeEach(() => db.exec("begin"));
afterEach(() => db.exec("rollback"));

const as = (role: "anon" | "authenticated" | "service_role", userId = "") =>
  db.exec(`set local role ${role}; set local request.jwt.claim.sub = '${userId}';`);
const rows = async (sql: string) => (await db.query(sql)).rows;

test("public のテーブルはすべて RLS が有効", async () => {
  const off = await rows(`
    select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity
  `);
  expect(off).toEqual([]);
});

describe("ログインした人", () => {
  beforeEach(() => as("authenticated", me));

  test("自分の行だけ読める", async () => {
    expect(await rows("select name from public.profiles")).toEqual([{ name: "わたし" }]);
    expect(await rows("select best_score from public.progress")).toEqual([{ best_score: 10 }]);
  });

  test("自分の profiles は書ける", async () => {
    const updated = await db.query("update public.profiles set name = 'あたらしい'");
    expect(updated.affectedRows).toBe(1);
  });

  test.each([
    ["作る", `insert into public.progress (user_id, night, cleared_at) values ('${me}', 2, now())`],
    ["書き換える", "update public.progress set cleared_at = now() where night = 1"],
    ["消す", "delete from public.progress where night = 1"],
  ])("自分の progress でも、直接は%sことができない", async (_, sql) => {
    await expect(db.query(sql)).rejects.toThrow(/permission denied/);
  });

  test("自分の行は消せる", async () => {
    const deleted = await db.query(`delete from public.profiles where user_id = '${me}'`);
    expect(deleted.affectedRows).toBe(1);
  });

  test("他の人の行は、書き換えも削除もできない", async () => {
    const updated = await db.query(`update public.profiles set updated_at = now() where user_id = '${other}'`);
    const deleted = await db.query(`delete from public.profiles where user_id = '${other}'`);
    expect([updated.affectedRows, deleted.affectedRows]).toEqual([0, 0]);
  });

  test("profiles に他の人の行は作れない", async () => {
    await expect(db.query(`insert into public.profiles (user_id, name) values ('${newcomer}', '見本')`)).rejects.toThrow(
      /row-level security/,
    );
  });

  test("profiles の自分の行を他の人のものにできない", async () => {
    await expect(db.query(`update public.profiles set user_id = '${newcomer}'`)).rejects.toThrow(/row-level security/);
  });

  test.each(["nights", "night_answers", "stories"])("夜と物語のテーブル %s は読めない", async (table) => {
    await expect(db.query(`select * from public.${table}`)).rejects.toThrow(/permission denied/);
  });
});

describe("ログインしていない人", () => {
  beforeEach(() => as("anon"));

  test.each(["profiles", "progress", "nights", "night_answers", "stories"])("%s は読めない", async (table) => {
    await expect(db.query(`select * from public.${table}`)).rejects.toThrow(/permission denied/);
  });
});

test("サーバー (service_role) は progress を書ける", async () => {
  await as("service_role");
  const saved = await db.query(`
    insert into public.progress (user_id, night, cleared_at) values ('${me}', 1, now()), ('${me}', 2, now())
    on conflict (user_id, night) do update set cleared_at = excluded.cleared_at
  `);
  expect(saved.affectedRows).toBe(2);
});

test("サーバー (service_role) は夜と物語を読める", async () => {
  await as("service_role");
  for (const table of ["nights", "night_answers"]) {
    expect(await rows(`select night from public.${table}`)).toEqual([{ night: 1 }]);
  }
  expect(await rows("select id from public.stories")).toEqual([{ id: "prologue" }]);
});
