import type { NightPublic } from "@/nights/schema";

export type Item = NightPublic["items"][number];

export type Memo = {
  id: string;
  name: string;
  text: string;
  /** 直した後に中身が変わった所の、直す前の記録 */
  old: boolean;
};

export type DutyState = {
  /** 02:00 から進んだ分 */
  minutes: number;
  /** 調べた順の id。同じ調べ先は1回だけ入る */
  seen: string[];
  /** 調べた後に中身が変わり、まだ見直していない id */
  stale: string[];
  memos: Memo[];
  /** 今開いている調べ先 */
  open: string | null;
  /** 今開いた調べ先で、新しく増えた調べ先 */
  found: string[];
  /** 離れたお客さん */
  lost: number;
  wrong: number;
  hints: number;
  /** 裏づけが足りなかった回数。前に保存した途中経過には無い */
  weak?: number;
};

export const start: DutyState = {
  minutes: 0,
  seen: [],
  stale: [],
  memos: [],
  open: null,
  found: [],
  lost: 0,
  wrong: 0,
  hints: 0,
};

export const isVisible = (item: Item, seen: string[]) => item.start || item.by.some((id) => seen.includes(id));

export const isDone = (state: DutyState, id: string) => state.seen.includes(id) && !state.stale.includes(id);

/** 同じ id の調べ先は差し替え、新しい id は後ろに足す。 */
export function mergeItems(items: Item[], changed: Item[]): Item[] {
  const next = new Map(items.map((i) => [i.id, i]));
  for (const item of changed) next.set(item.id, item);
  return [...next.values()];
}

/** 調べ先を開く。開いているものを押すと閉じる。時間が進むのは、はじめて調べた時と、中身が変わった後の1回。 */
export function toggleItem(items: Item[], state: DutyState, id: string): DutyState {
  if (state.open === id) return { ...state, open: null, found: [] };
  const item = items.find((i) => i.id === id);
  if (!item || !isVisible(item, state.seen)) return state;
  if (isDone(state, id)) return { ...state, open: id, found: [] };

  const seen = state.seen.includes(id) ? state.seen : [...state.seen, id];
  const found = items.filter((i) => !isVisible(i, state.seen) && isVisible(i, seen)).map((i) => i.id);
  const memo = { id, name: item.name, text: item.memo, old: false };
  const memos = state.memos.some((m) => m.id === id)
    ? state.memos.map((m) => (m.id === id ? memo : m))
    : [...state.memos, memo];
  return {
    ...state,
    minutes: state.minutes + item.cost,
    seen,
    stale: state.stale.filter((s) => s !== id),
    memos,
    open: id,
    found,
  };
}

/** 1つ目を直した後。中身が変わる調べ先は、調べ直しになる。 */
export function advance(state: DutyState, changed: Item[]): DutyState {
  const ids = changed.map((i) => i.id);
  return {
    ...state,
    stale: state.seen.filter((id) => ids.includes(id)),
    memos: state.memos.map((m) => (ids.includes(m.id) ? { ...m, old: true } : m)),
    open: null,
    found: [],
  };
}

/** 原因か直し方を外した。お客さんが離れるのは、この時だけ。 */
export const miss = (s: DutyState): DutyState => ({ ...s, minutes: s.minutes + 5, wrong: s.wrong + 1, lost: s.lost + 60 });
/** 根拠が弱い */
export const weak = (s: DutyState): DutyState => ({ ...s, minutes: s.minutes + 3, weak: (s.weak ?? 0) + 1 });
/** 先輩に電話 */
export const called = (s: DutyState): DutyState => ({ ...s, minutes: s.minutes + 3, hints: s.hints + 1 });

/** 調べた数では下げない。下がるのは、間違い、裏づけ不足、ヒントの時だけ */
export function score({ wrong, weak = 0, hints }: Pick<DutyState, "wrong" | "weak" | "hints">) {
  const points = Math.max(10, 100 - wrong * 15 - (weak + hints) * 5);
  const rank = points >= 90 ? "S" : points >= 70 ? "A" : points >= 50 ? "B" : "C";
  return { points, rank };
}

export function clock(minutes: number) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two((2 + Math.floor(minutes / 60)) % 24)}:${two(minutes % 60)}`;
}
