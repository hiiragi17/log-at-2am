/*
 * 名前と見た目。画面はこの端末の保存値を使う。ログインしていれば、サーバーにも保存する (records.ts)。
 * 色と髪型は mock/index.html と同じ。
 */

export const HAIRS = [
  ["short", "短め"],
  ["bob", "ボブ"],
  ["long", "長め"],
  ["tail", "結び"],
  ["crop", "ベリーショート"],
  ["spiky", "ツンツン"],
  ["part", "七三"],
  ["curly", "くせ毛"],
] as const;

export const BUILDS = [
  ["slim", "ほっそり"],
  ["wide", "がっしり"],
] as const;

export const GLASSES = [
  ["none", "なし"],
  ["round", "丸"],
  ["square", "四角"],
] as const;

export const ITEMS = [
  ["none", "なし"],
  ["headphones", "ヘッドホン"],
  ["incam", "インカム"],
  ["badge", "社員証"],
  ["laptop", "ノートPC"],
  ["drink", "エナドリ"],
] as const;

export const CLOTHES = [
  ["tee", "Tシャツ"],
  ["hoodie", "パーカー"],
  ["shirt", "シャツ"],
] as const;

export const MOODS = [
  ["smile", "にこにこ"],
  ["calm", "おちつき"],
  ["sleepy", "ねむそう"],
] as const;

export const PALETTE = {
  hair: ["#3b2f2f", "#6b4a2b", "#c8893a", "#22263a", "#8a3f52", "#c9c9d6", "#d9644a", "#e7c56a", "#4f6fb8", "#5e9e6e", "#d97ca6"],
  skin: ["#f6d3b3", "#f2c9a0", "#e8b58c", "#c68a62"],
  cloth: ["#ffb547", "#7fc8ff", "#c9a2ff", "#8fe0a0", "#ff9e8a", "#e9edf8", "#2b3a62", "#3a3f4b", "#c9534d", "#3f7d6e", "#f4d35e", "#f28dc0"],
  frame: ["#e9edf8", "#23202b", "#c9534d", "#4f8fd8", "#c8893a", "#8fe0a0"],
} as const;

export const NAME_MAX = 8;

export type Hair = (typeof HAIRS)[number][0];
type Value<T extends readonly (readonly [string, string])[]> = T[number][0];
export type Profile = {
  name: string;
  style: Hair;
  build: Value<typeof BUILDS>;
  glasses: Value<typeof GLASSES>;
  item: Value<typeof ITEMS>;
  wear: Value<typeof CLOTHES>;
  mood: Value<typeof MOODS>;
  hair: string;
  skin: string;
  cloth: string;
  frame: string;
};

export const defaultProfile: Profile = {
  name: "",
  style: "short",
  build: "slim",
  glasses: "none",
  item: "none",
  wear: "tee",
  mood: "smile",
  hair: "#3b2f2f",
  skin: "#f2c9a0",
  cloth: "#ffb547",
  frame: "#e9edf8",
};

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

/** 見た目の文字数で切る。「𠮷」や絵文字を途中で割らない */
export const cutName = (name: string, max = NAME_MAX) =>
  Array.from(segmenter.segment(name), (part) => part.segment)
    .slice(0, max)
    .join("");

/** 呼び名。名前が空なら「あなた」 */
export const displayName = (profile: Profile) => cutName(profile.name.trim()) || "あなた";

const KEY = "profile";

/** 保存した値は書き換えられるので、知っている値だけを使う */
export function parseProfile(raw: string | null): Profile {
  let saved: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (value && typeof value === "object") saved = value as Record<string, unknown>;
  } catch {
    // 壊れていたら、はじめの姿にする
  }
  const oneOf = <T extends string>(value: unknown, list: readonly T[], fallback: T): T =>
    list.find((v) => v === value) ?? fallback;
  const choice = <T extends string>(value: unknown, list: readonly (readonly [T, string])[], fallback: T) =>
    oneOf(value, list.map(([v]) => v), fallback);
  const color = (value: unknown, list: readonly string[], fallback: string) => oneOf(value, list, fallback);
  return {
    name: typeof saved.name === "string" ? cutName(saved.name, 40) : "",
    style: choice(saved.style, HAIRS, defaultProfile.style),
    build: choice(saved.build, BUILDS, defaultProfile.build),
    glasses: choice(saved.glasses, GLASSES, defaultProfile.glasses),
    item: choice(saved.item, ITEMS, defaultProfile.item),
    wear: choice(saved.wear, CLOTHES, defaultProfile.wear),
    mood: choice(saved.mood, MOODS, defaultProfile.mood),
    hair: color(saved.hair, PALETTE.hair, defaultProfile.hair),
    skin: color(saved.skin, PALETTE.skin, defaultProfile.skin),
    cloth: color(saved.cloth, PALETTE.cloth, defaultProfile.cloth),
    frame: color(saved.frame, PALETTE.frame, defaultProfile.frame),
  };
}

// useSyncExternalStore 向け。保存できない端末 (localStorage が使えない) では、開いている間だけ覚える
const listeners = new Set<() => void>();
let memory: string | null = null;
let cache: { raw: string | null; profile: Profile } = { raw: null, profile: defaultProfile };

function read() {
  try {
    // memory があるのは、直前の書き込みに失敗した時。古い保存値より新しい
    return memory ?? localStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

export function getProfile() {
  const raw = read();
  if (raw !== cache.raw) cache = { raw, profile: parseProfile(raw) };
  return cache.profile;
}

export function saveProfile(profile: Profile) {
  const raw = JSON.stringify(profile);
  try {
    localStorage.setItem(KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

const OWNER = "profile-owner";

/** 端末の保存値が別の人のものなら、はじめの姿に戻す。持ち主が分からない値は引き継ぐ */
export function claimProfile(owner: string) {
  try {
    const before = localStorage.getItem(OWNER);
    if (before && before !== owner) saveProfile(defaultProfile);
    localStorage.setItem(OWNER, owner);
  } catch {
    // localStorage が使えない端末には、前の人の値も残らない
  }
}

export function subscribeProfile(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
