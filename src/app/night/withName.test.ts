import { expect, test } from "vitest";
import type { Item } from "./dutyState";
import { withName } from "./withName";

test("調べ先の本文の {name} を名前にする。記号を含む名前も、そのまま出す", () => {
  const item = { id: "i", body: [{ type: "chat", from: "見本", time: "いま", text: "社員証: {name}" }], memo: "{name}" } as unknown as Item;
  expect(withName([item], "$& さん")[0]).toMatchObject({ body: [{ text: "社員証: $& さん" }], memo: "$& さん" });
});
