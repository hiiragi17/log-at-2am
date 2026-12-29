/* mock/index.html の顔を書き出したもの。1文字が1マスで、"." は塗らない */
export type Sprite = { map: string[]; colors: Record<string, string> };

export const catSleepy: Sprite = {
  map: [
    "..o........z..",
    ".ooo......zzz.",
    ".opoo....zzpz.",
    ".oppookkkzppz.",
    ".oooookkkzzzz.",
    "ooooookkkzzzzz",
    "ooooookkkkkkkk",
    "kkeeekkkkeeekk",
    "kbbkwwppwwkbbk",
    "kkkwwmwwmwwkkk",
    ".kkwwwmmwwwkk.",
    "...kkkkkkkk...",
  ],
  colors: { o: "#f2ae5f", z: "#4b4650", p: "#ff8f9c", k: "#fff6e8", e: "#2a2230", b: "#ffab9e", w: "#fff6e8", m: "#8a4a3a" },
};

export const catSurprise: Sprite = {
  map: [
    "..o........z..",
    ".ooo......zzz.",
    ".opoo....zzpz.",
    ".oppookkkzppz.",
    ".oooookkkzzzz.",
    "oohheokkkhhezz",
    "ooeeeokkkeeekk",
    "kkeeekkkkeeekk",
    "kbbkwwppwwkbbk",
    "kkkwwwmmwwwkkk",
    ".kkwwwmmwwwkk.",
    "...kkkkkkkk...",
  ],
  colors: { o: "#f2ae5f", z: "#4b4650", p: "#ff8f9c", k: "#fff6e8", h: "#ffffff", e: "#2a2230", b: "#ffab9e", w: "#fff6e8", m: "#8a4a3a" },
};

export const senpaiSleepy: Sprite = {
  map: [
    "...hhhhhh...",
    ".hhhhhhhhhh.",
    ".hhsssssshh.",
    "hhsssssssshh",
    ".sggsssggs..",
    ".seesggees..",
    ".ssssssssss.",
    ".ssssssssss.",
    "..sssmssss..",
    "...ssssss...",
    ".bbbbssbbbb.",
    "bbbbbbbbbbbb",
  ],
  colors: { h: "#4a3426", s: "#f2c9a0", g: "#8fa0c8", e: "#23202b", m: "#b5565a", b: "#3f7d6e" },
};

export const senpaiSurprise: Sprite = {
  map: [
    "...hhhhhh...",
    ".hhhhhhhhhh.",
    ".hhsssssshh.",
    "hhsssssssshh",
    ".sgesssegs..",
    ".sgesggegs..",
    ".ssssssssss.",
    ".ssssssssss.",
    "..sssmmsss..",
    "...ssmmss...",
    ".bbbbssbbbb.",
    "bbbbbbbbbbbb",
  ],
  colors: { h: "#4a3426", s: "#f2c9a0", g: "#8fa0c8", e: "#23202b", m: "#b5565a", b: "#3f7d6e" },
};

export const shadow: Sprite = {
  map: [
    "...hhhhhh...",
    ".hhhhhhhhhh.",
    ".hhsssssshh.",
    "hhsssssssshh",
    "hsssssssssh.",
    ".ssesssses..",
    ".ssssssssss.",
    ".ssssssssss.",
    "..sssmmsss..",
    "...ssssss...",
    ".bbbbssbbbb.",
    "bbbbbbbbbbbb",
  ],
  colors: { h: "#3b2f2f", s: "#f2c9a0", e: "#23202b", m: "#b5565a", b: "#ffb547" },
};
