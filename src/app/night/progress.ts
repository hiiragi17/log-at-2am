/*
 * 夜の途中経過。マイページへ戻ったり、画面を閉じたりしても続きから遊べるように、端末に覚える。
 * 正解は含まない (画面に出たものだけ)。判定はサーバーがする。
 */
import type { NightPublic } from "@/nights/schema";
import type { Picks } from "./Diagnose";
import type { DutyState } from "./dutyState";
import type { Verdict } from "./judge";

/** 形を変えたら増やす。古い形は読み捨てる */
const FORMAT = 1;

export type Progress = {
  state: DutyState;
  briefed: boolean;
  study: NightPublic["study"] | null;
  view: "look" | "memo" | "diagnose" | "fixed";
  picks: Picks;
  firstStep: number;
  feedback: { title: string; why: string } | null;
  hint: string;
  second: Extract<Verdict, { kind: "fixed" }>["stage2"] | null;
};

/** 同じ端末を使う別の人の続きは出さないように、持ち主ごとに分ける */
export const progressKey = (owner: string, no: number) => `night:${owner}:${no}`;

/** 夜の中身が変わっていたら、問題と食い違うので使わない */
export function loadProgress(key: string, version: string): Progress | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (saved?.format !== FORMAT || saved.version !== version) return null;
    const { state } = saved.progress;
    return Array.isArray(state.seen) && Array.isArray(state.memos) ? saved.progress : null;
  } catch {
    return null;
  }
}

export function saveProgress(key: string, version: string, progress: Progress) {
  try {
    localStorage.setItem(key, JSON.stringify({ format: FORMAT, version, progress }));
  } catch {
    // 保存できない端末では、開いている間だけ覚える
  }
}

export function clearProgress(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // 保存できない端末には、残っていない
  }
}
