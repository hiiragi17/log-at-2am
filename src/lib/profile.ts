/*
 * 名前と見た目。ログインと保存 (#17) ができるまで、この端末のブラウザにだけ置く。
 * 色と髪型は mock/index.html と同じ。
 */

export const HAIRS = [
  ["short", "短め"],
  ["bob", "ボブ"],
  ["long", "長め"],
  ["tail", "結び"],
] as const;

export const PALETTE = {
  hair: ["#3b2f2f", "#6b4a2b", "#c8893a", "#22263a", "#8a3f52", "#c9c9d6"],
  skin: ["#f6d3b3", "#f2c9a0", "#e8b58c", "#c68a62"],
  cloth: ["#ffb547", "#7fc8ff", "#c9a2ff", "#8fe0a0", "#ff9e8a", "#e9edf8"],
} as const;

export const NAME_MAX = 8;

export type Hair = (typeof HAIRS)[number][0];
export type Profile = { name: string; style: Hair; hair: string; skin: string; cloth: string };

export const defaultProfile: Profile = { name: "", style: "short", hair: "#3b2f2f", skin: "#f2c9a0", cloth: "#ffb547" };

/** 呼び名。名前が空なら「あなた」 */
export const displayName = (profile: Profile) => profile.name.trim().slice(0, NAME_MAX) || "あなた";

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
  const oneOf = <T extends string>(value: unknown, list: readonly T[], fallback: string) =>
    list.find((v) => v === value) ?? fallback;
  return {
    name: typeof saved.name === "string" ? saved.name.slice(0, 20) : "",
    style: oneOf(saved.style, HAIRS.map(([v]) => v), defaultProfile.style) as Hair,
    hair: oneOf(saved.hair, PALETTE.hair, defaultProfile.hair),
    skin: oneOf(saved.skin, PALETTE.skin, defaultProfile.skin),
    cloth: oneOf(saved.cloth, PALETTE.cloth, defaultProfile.cloth),
  };
}

// useSyncExternalStore 向け。保存できない端末 (localStorage が使えない) では、開いている間だけ覚える
const listeners = new Set<() => void>();
let memory: string | null = null;
let cache: { raw: string | null; profile: Profile } = { raw: null, profile: defaultProfile };

function read() {
  try {
    return localStorage.getItem(KEY) ?? memory;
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

export function subscribeProfile(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
