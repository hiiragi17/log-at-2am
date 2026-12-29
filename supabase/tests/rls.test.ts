// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const me = "00000000-0000-0000-0000-00000000000a";
const other = "00000000-0000-0000-0000-00000000000b";

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(read("./supabase-stub.sql"));
  for (const file of readdirSync(new URL("../migrations", import.meta.url)).sort()) {
    await db.exec(read(`../migrations/${file}`));
  }
  // 中身は作り物
  await db.exec(`
    insert into auth.users values ('${me}'), ('${other}');
    insert into public.profiles (user_id, name) values ('${me}', 'わたし'), ('${other}', 'ほかの人');
    insert into public.progress (user_id, night, best_score) values ('${me}', 1, 10), ('${other}', 1, 90);
    insert into public.night_answers (night, content) values (1, '{"cause": "見本"}');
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

  test("自分の行は書ける", async () => {
    const updated = await db.query("update public.progress set best_score = 20 where night = 1");
    expect(updated.affectedRows).toBe(1);
    await db.query(`insert into public.progress (user_id, night) values ('${me}', 2)`);
  });

  test("他の人の行は、書き換えも削除もできない", async () => {
    for (const table of ["profiles", "progress"]) {
      const updated = await db.query(`update public.${table} set updated_at = now() where user_id = '${other}'`);
      const deleted = await db.query(`delete from public.${table} where user_id = '${other}'`);
      expect([updated.affectedRows, deleted.affectedRows]).toEqual([0, 0]);
    }
  });

  test("他の人の行は作れない", async () => {
    await expect(db.query(`insert into public.progress (user_id, night) values ('${other}', 2)`)).rejects.toThrow(
      /row-level security/,
    );
  });

  test("自分の行を他の人のものにできない", async () => {
    await expect(db.query(`update public.progress set user_id = '${other}', night = 3`)).rejects.toThrow(
      /row-level security/,
    );
  });

  test("正解のテーブルは読めない", async () => {
    await expect(db.query("select * from public.night_answers")).rejects.toThrow(/permission denied/);
  });
});

describe("ログインしていない人", () => {
  beforeEach(() => as("anon"));

  test.each(["profiles", "progress", "night_answers"])("%s は読めない", async (table) => {
    await expect(db.query(`select * from public.${table}`)).rejects.toThrow(/permission denied/);
  });
});

test("サーバー (service_role) は正解を読める", async () => {
  await as("service_role");
  expect(await rows("select night from public.night_answers")).toEqual([{ night: 1 }]);
});
