import type { NightPublic } from "@/nights/schema";

export type Item = NightPublic["items"][number];

export type DutyState = {
  /** 02:00 から進んだ分 */
  minutes: number;
  /** 調べた順の id。同じ調べ先は1回だけ入る */
  seen: string[];
  /** 今開いている調べ先 */
  open: string | null;
  /** 今開いた調べ先で、新しく増えた調べ先 */
  found: string[];
};

export const start: DutyState = { minutes: 0, seen: [], open: null, found: [] };

export const isVisible = (item: Item, seen: string[]) => item.start || item.by.some((id) => seen.includes(id));

/** 調べ先を開く。開いているものを押すと閉じる。時間が進むのは、はじめて調べた時だけ。 */
export function toggleItem(items: Item[], state: DutyState, id: string): DutyState {
  if (state.open === id) return { ...state, open: null, found: [] };
  const item = items.find((i) => i.id === id);
  if (!item || !isVisible(item, state.seen)) return state;
  if (state.seen.includes(id)) return { ...state, open: id, found: [] };

  const seen = [...state.seen, id];
  const found = items.filter((i) => !isVisible(i, state.seen) && isVisible(i, seen)).map((i) => i.id);
  return { minutes: state.minutes + item.cost, seen, open: id, found };
}

export function clock(minutes: number) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two((2 + Math.floor(minutes / 60)) % 24)}:${two(minutes % 60)}`;
}
