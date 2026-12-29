// @vitest-environment node
import { createClient } from "@supabase/supabase-js";
import { expect, test, vi } from "vitest";
import { readClaims } from "./claims";

const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

test("alg を書き換えたトークンは、例外にせず未ログインにする", async () => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${part({ alg: "XX999", kid: "fake-key" })}.${part({ sub: "fake-user", exp })}.c2ln`;
  const session = { access_token: token, refresh_token: "fake", expires_at: exp, token_type: "bearer" };
  const supabase = createClient("http://supabase.test", "fake-key", {
    auth: {
      autoRefreshToken: false,
      storageKey: "auth",
      storage: {
        getItem: () => JSON.stringify(session),
        setItem: () => {},
        removeItem: () => {},
      },
    },
    // 鍵の一覧だけを返す、作り物のサーバー
    global: { fetch: async () => Response.json({ keys: [{ kid: "fake-key", kty: "EC" }] }) },
  });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  await expect(supabase.auth.getClaims()).rejects.toThrow("Invalid alg claim");
  await expect(readClaims(supabase)).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalledOnce();
});
