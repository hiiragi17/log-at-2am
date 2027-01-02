import type { Item } from "./dutyState";

/** 調べ先の文字の中の {name} を、遊ぶ人の名前に置き換える */
export function withName(items: Item[], name: string): Item[] {
  const fill = (value: unknown): unknown => {
    if (typeof value === "string") return value.replaceAll("{name}", () => name);
    if (Array.isArray(value)) return value.map(fill);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v)]));
    return value;
  };
  return items.map((item) => fill(item) as Item);
}
