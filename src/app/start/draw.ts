/*
 * はじめの画面の絵。サーバー室に立つ自分と、足元に来る猫。
 * t は開いてからの秒数。
 */
import type { Profile } from "@/lib/profile";
import { catSleepy, type Sprite } from "../title/sprites";

export const WIDTH = 128;
export const HEIGHT = 80;

export type Rect = (x: number, y: number, w: number, h: number, color: string) => void;

/** 影と光の色。1より小さいと暗く、大きいと明るい */
export function shade(hex: string, factor: number) {
  const part = (i: number) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * factor));
  return `#${[1, 3, 5].map((i) => part(i).toString(16).padStart(2, "0")).join("")}`;
}

// 目の上の位置と高さ
const EYES: Record<Mood, [number, number]> = { smile: [9, 4], calm: [10, 3], sleepy: [11, 2], surprise: [8, 5], sad: [10, 3] };

// 頭の丸み。上の行から順の、中心から端までの幅
const HEAD = [5, 8, 9, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 9, 8, 6];
export const CX = 64;
export const TOP = 25;

export function room(rect: Rect, t: number) {
  rect(0, 0, WIDTH, 62, "#1a2447");
  rect(0, 62, WIDTH, 18, "#28345e");
  rect(0, 62, WIDTH, 1, "#4a5c8e");
  for (let x = 8; x < WIDTH; x += 24) rect(x, 63, 1, 17, "#232e55");

  /* 窓と月 */
  rect(48, 5, 32, 22, "#6b7aa6");
  rect(50, 7, 28, 18, "#0b1122");
  rect(70, 9, 5, 5, "#ffe9b0");
  rect(68, 8, 4, 4, "#0b1122");
  [[54, 11], [61, 19], [74, 20], [57, 22]].forEach(([x, y], i) => {
    if ((Math.floor(t * 3) + i) % 5) rect(x!, y!, 1, 1, "#cdd5ee");
  });
  rect(63, 7, 1, 18, "#6b7aa6");

  /* サーバー */
  [4, 24, 90, 110].forEach((x, rack) => {
    rect(x, 16, 16, 46, "#56678f");
    rect(x + 1, 17, 14, 44, "#17213c");
    for (let i = 0; i < 6; i++) {
      rect(x + 3, 20 + i * 7, 10, 4, "#2b3a62");
      rect(x + 10, 21 + i * 7, 2, 2, (Math.floor(t * 4) + i * 3 + rack) % 5 ? "#6fd8b6" : "#2f6b5c");
    }
  });

  /* 足元の明かり */
  rect(CX - 18, 72, 36, 4, "#34426f");
  rect(CX - 14, 71, 28, 6, "#34426f");
}

/** 物語の中では、選べる表情のほかに驚きと悲しみがある */
export type Mood = Profile["mood"] | "surprise" | "sad";
export type Look = Omit<Profile, "name" | "mood"> & { mood: Mood };

/** 立ち姿。中心が CX、頭の上が TOP のあたり */
export function person(rect: Rect, p: Look, t: number) {
  const bob = Math.floor(t * 1.4) % 2;
  const y = TOP + bob;
  const blink = t % 3.2 > 3.05;
  const hair = p.hair;
  const hairDark = shade(hair, 0.7);
  const hairLight = shade(hair, 1.4);
  const skin = p.skin;
  const skinDark = shade(skin, 0.85);
  const cloth = p.cloth;
  const clothDark = shade(cloth, 0.75);
  const line = "#23202b";

  /* 後ろ髪 */
  if (p.style === "long") {
    rect(CX - 13, y + 6, 26, 24, hairDark);
    rect(CX - 12, y + 30, 24, 2, hairDark);
  }
  if (p.style === "tail") {
    rect(CX + 9, y + 3, 6, 8, hair);
    rect(CX + 12, y + 9, 5, 12, hair);
    rect(CX + 13, y + 20, 3, 4, hairDark);
  }

  /* 足 */
  [-7, 2].forEach((dx) => {
    rect(CX + dx, TOP + 33, 5, 11, "#2b3a62");
    rect(CX + dx + 4, TOP + 33, 1, 11, "#202c4c");
    rect(CX + dx - 1, TOP + 44, 7, 3, "#0b1122");
  });

  /* 胴と腕。がっしりは、肩と胴を左右に広げる */
  const w = p.build === "wide" ? 2 : 0;
  rect(CX - 8 - w, y + 20, 16 + w * 2, 2, cloth);
  rect(CX - 9 - w, y + 22, 18 + w * 2, 13 - bob, cloth);
  rect(CX + 5 + w, y + 22, 4, 13 - bob, clothDark);
  const sleeve = p.wear === "tee" ? 5 : 11;
  [-13 - w, 9 + w].forEach((dx) => {
    rect(CX + dx, y + 22, 4, sleeve, dx < 0 ? cloth : clothDark);
    rect(CX + dx, y + 22 + sleeve, 4, 12 - sleeve, skin);
    rect(CX + dx, y + 33, 4, 3, skin);
  });

  /* 首 */
  rect(CX - 3, y + 18, 6, 4, skinDark);

  if (p.wear === "tee") rect(CX - 3, y + 20, 6, 2, skinDark);
  if (p.wear === "hoodie") {
    rect(CX - 8, y + 19, 5, 4, clothDark);
    rect(CX + 3, y + 19, 5, 4, clothDark);
    rect(CX - 3, y + 23, 1, 5, "#e9edf8");
    rect(CX + 2, y + 23, 1, 5, "#e9edf8");
    rect(CX - 5, y + 29, 10, 4, clothDark);
  }
  if (p.wear === "shirt") {
    rect(CX - 5, y + 20, 4, 3, "#ffffff");
    rect(CX + 1, y + 20, 4, 3, "#ffffff");
    rect(CX, y + 23, 1, 11 - bob, clothDark);
    [24, 28, 32].forEach((dy) => rect(CX - 2, y + dy, 1, 1, "#ffffff"));
  }

  /* 顔 */
  HEAD.forEach((half, row) => rect(CX - half, y + row, half * 2, 1, skin));
  HEAD.forEach((half, row) => row > 5 && rect(CX + half - 2, y + row, 2, 1, skinDark));
  rect(CX - 12, y + 10, 1, 4, skin);
  rect(CX + 11, y + 10, 1, 4, skinDark);

  /* 目、ほお、口 */
  [-7, 4].forEach((dx) => {
    if (blink) return rect(CX + dx, y + 11, 3, 1, line);
    const [top, height] = EYES[p.mood];
    rect(CX + dx, y + top, 3, height, line);
    if (p.mood === "sleepy") rect(CX + dx, y + 10, 3, 1, skinDark);
    else rect(CX + dx, y + top, 1, 1, "#ffffff");
    // 下がり眉
    if (p.mood === "sad") {
      rect(CX + dx + (dx < 0 ? 1 : 0), y + 8, 2, 1, line);
      rect(CX + dx + (dx < 0 ? 3 : -1), y + 7, 1, 1, line);
    }
  });
  rect(CX - 9, y + 14, 3, 1, "#ff9e9e");
  rect(CX + 6, y + 14, 3, 1, "#ff9e9e");
  const mouth = "#b5565a";
  if (p.mood === "smile") {
    rect(CX - 3, y + 15, 1, 1, mouth);
    rect(CX + 2, y + 15, 1, 1, mouth);
    rect(CX - 2, y + 16, 4, 1, mouth);
  } else if (p.mood === "calm") rect(CX - 2, y + 15, 4, 1, mouth);
  else if (p.mood === "surprise") rect(CX - 2, y + 15, 4, 3, mouth);
  else if (p.mood === "sad") {
    rect(CX - 2, y + 15, 4, 1, mouth);
    rect(CX - 3, y + 16, 1, 1, mouth);
    rect(CX + 2, y + 16, 1, 1, mouth);
  }
  else rect(CX - 1, y + 15, 2, 2, mouth);

  /* 前髪 */
  if (p.style === "crop") {
    HEAD.slice(0, 4).forEach((half, row) => rect(CX - half, y + row, half * 2, 1, hair));
    rect(CX - 11, y + 4, 2, 4, hair);
    rect(CX + 9, y + 4, 2, 4, hairDark);
    rect(CX - 5, y + 1, 6, 1, hairLight);
  } else {
    HEAD.slice(0, 6).forEach((half, row) => rect(CX - half - 1, y + row - 1, half * 2 + 2, 1, hair));
    const side = p.style === "bob" ? 13 : p.style === "long" ? 17 : 5;
    rect(CX - 12, y + 5, 3, side, hair);
    rect(CX + 9, y + 5, 3, side, hairDark);
    if (p.style === "part") {
      // 分け目から、右へ流す
      rect(CX - 12, y + 5, 5, 2, hair);
      rect(CX - 4, y + 5, 16, 1, hair);
      rect(CX + 2, y + 6, 10, 1, hair);
      rect(CX + 7, y + 7, 5, 1, hair);
      rect(CX - 6, y - 1, 1, 6, skinDark);
      rect(CX - 3, y + 1, 9, 1, hairLight);
    } else {
      rect(CX - 12, y + 5, 7, 2, hair);
      rect(CX - 1, y + 5, 3, 1, hair);
      rect(CX + 6, y + 5, 6, 2, hair);
      rect(CX - 6, y + 1, 7, 1, hairLight);
      rect(CX - 8, y + 2, 3, 1, hairLight);
    }
  }
  if (p.style === "bob") {
    rect(CX - 13, y + 9, 2, 9, hair);
    rect(CX + 11, y + 9, 2, 9, hairDark);
    rect(CX - 10, y + 17, 3, 2, hair);
    rect(CX + 7, y + 17, 3, 2, hairDark);
  }
  if (p.style === "tail") rect(CX + 9, y + 3, 4, 3, "#ff7a72");
  if (p.style === "spiky") {
    [-10, -5, 0, 5].forEach((dx) => {
      rect(CX + dx, y - 3, 5, 2, hair);
      rect(CX + dx + 2, y - 5, 2, 2, hair);
    });
    rect(CX + 11, y + 1, 3, 2, hairDark);
    rect(CX - 14, y + 1, 3, 2, hair);
  }
  if (p.style === "curly") {
    [-13, -9, -5, -1, 3, 7].forEach((dx, i) => rect(CX + dx, y - 3 + (i % 2), 6, 4, i % 2 ? hairDark : hair));
    [2, 6].forEach((dy) => {
      rect(CX - 14, y + dy, 4, 3, hair);
      rect(CX + 10, y + dy, 4, 3, hairDark);
    });
    [-7, -1, 5].forEach((dx) => rect(CX + dx, y + 6, 3, 1, hair));
  }

  /* 眼鏡 */
  if (p.glasses !== "none") {
    const frame = p.frame;
    const round = p.glasses === "round" ? 1 : 0;
    [-9, 2].forEach((dx) => {
      rect(CX + dx + round, y + 8, 7 - round * 2, 1, frame);
      rect(CX + dx + round, y + 13, 7 - round * 2, 1, frame);
      rect(CX + dx, y + 8 + round, 1, 6 - round * 2, frame);
      rect(CX + dx + 6, y + 8 + round, 1, 6 - round * 2, frame);
    });
    rect(CX - 2, y + 10, 4, 1, frame);
  }

  /* 小物 */
  if (p.item === "headphones") {
    rect(CX - 9, y - 3, 18, 2, "#8fa0c8");
    rect(CX - 12, y - 2, 4, 3, "#8fa0c8");
    rect(CX + 8, y - 2, 4, 3, "#8fa0c8");
    rect(CX - 14, y + 1, 2, 9, "#8fa0c8");
    rect(CX + 12, y + 1, 2, 9, "#8fa0c8");
    rect(CX - 15, y + 8, 4, 8, "#ff7a72");
    rect(CX + 11, y + 8, 4, 8, "#c9534d");
  }
  if (p.item === "incam") {
    rect(CX - 14, y + 9, 3, 6, "#3a3f4b");
    rect(CX - 13, y + 15, 1, 3, "#3a3f4b");
    rect(CX - 12, y + 17, 6, 1, "#3a3f4b");
    rect(CX - 7, y + 16, 3, 3, "#23202b");
    rect(CX - 13, y + 10, 1, 1, "#6fd8b6");
  }
  if (p.item === "badge") {
    [0, 1, 2, 3].forEach((i) => {
      rect(CX - 4 + i, y + 21 + i * 2, 1, 2, "#4f8fd8");
      rect(CX + 3 - i, y + 21 + i * 2, 1, 2, "#4f8fd8");
    });
    rect(CX - 3, y + 28, 6, 6, "#ffffff");
    rect(CX - 2, y + 29, 2, 2, "#8fa0c8");
    rect(CX - 2, y + 32, 4, 1, "#8fa0c8");
  }
  if (p.item === "laptop") {
    rect(CX - 9, y + 26, 18, 10, "#8fa0c8");
    rect(CX - 8, y + 27, 16, 8, "#56678f");
    rect(CX - 1, y + 30, 2, 2, "#e9edf8");
    rect(CX - 10, y + 36, 20, 1, "#e9edf8");
    rect(CX - 11 - w, y + 33, 3, 3, skin);
    rect(CX + 8 + w, y + 33, 3, 3, skin);
  }
  if (p.item === "drink") {
    rect(CX + 10 + w, y + 29, 5, 9, "#23202b");
    rect(CX + 10 + w, y + 29, 5, 1, "#c9c9d6");
    rect(CX + 11 + w, y + 32, 3, 3, "#8fe0a0");
    rect(CX + 9 + w, y + 34, 3, 2, skin);
  }
}

/** 体としっぽのある猫。(x, y) は顔の左上で、足の先は y + 18 */
export function sittingCat(rect: Rect, x: number, y: number, t: number, face: Sprite = catSleepy) {
  rect(x + 2, y + 10, 10, 5, "#fff6e8");
  rect(x + 3, y + 10, 4, 3, "#f2ae5f");
  rect(x - 1, y + 6 + (Math.floor(t * 2) % 2), 2, 8, "#f2ae5f");
  rect(x, y + 13, 3, 2, "#f2ae5f");
  [3, 9].forEach((dx) => rect(x + dx, y + 15, 3, 3, "#fff6e8"));
  face.map.forEach((row, dy) =>
    [...row].forEach((key, dx) => {
      if (key !== ".") rect(x + dx, y + dy, 1, 1, face.colors[key]!);
    }),
  );
}

/** 猫は左から歩いてきて、足元に座る */
function cat(rect: Rect, t: number) {
  const arrived = t >= 2.5;
  const x = arrived ? 34 : Math.round(-16 + (t / 2.5) * 50);
  const y = 60 - (!arrived && Math.floor(t * 6) % 2 ? 1 : 0);
  sittingCat(rect, x, y, t);
}

export function draw(rect: Rect, profile: Profile, t: number) {
  room(rect, t);
  person(rect, profile, t);
  cat(rect, t);
}
