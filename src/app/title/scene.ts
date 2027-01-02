/*
 * タイトル画面の夜。雰囲気だけの作り物で、本編の手がかりは入れない。
 * t は1周の中の秒数。
 */
import { CAST } from "../prologue/cast";
import { CX, person, TOP } from "../start/draw";
import { catSleepy, catSurprise, shadow, type Sprite } from "./sprites";

export const WIDTH = 180;
export const HEIGHT = 120;
export const LOOP = 11.5;
/** 動きを減らす設定の時に見せる瞬間 */
export const STILL = 6.15;

const LOG = [
  { at: 0.2, text: "01:59:41  backup ok", tone: "ok" },
  { at: 2.6, text: "01:59:58  door: open", tone: "warn" },
  { at: 4.1, text: "02:00:00  login: ???", tone: "alert" },
  { at: 5.4, text: "02:00:03  rm night.log", tone: "alert" },
  { at: 7, text: "02:00:09  ......まだ いる", tone: "alert" },
] as const;

/** 画面の下に出す直近3行。1秒に30文字ずつ打たれる */
export function logAt(t: number) {
  return LOG.filter((line) => t >= line.at)
    .slice(-3)
    .map((line) => ({ tone: line.tone, text: line.text.slice(0, Math.floor((t - line.at) * 30) + 1) }));
}

type Point = [number, number];

const DIGITS = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "5": ["111", "100", "111", "001", "111"],
  "9": ["111", "101", "111", "001", "111"],
};
const ALERT = ["111", "001", "011", "000", "010"];
const SLEEP = ["111", "001", "010", "100", "111"];
/* にゃー。小さい画面に文字を描くとにじむので、ドットで持つ */
const MEOW = [
  "1..........1..1.........",
  "1..11111...1111.........",
  "1........111...1........",
  "1..........1..1..1111111",
  "1..........1.1..........",
  "1.1.........1...........",
  "11.1........1...........",
  "1...11111...............",
];
const FOOTPRINTS: Point[] = [
  [140, 100],
  [130, 106],
  [118, 101],
  [106, 108],
  [94, 103],
  [82, 110],
  [70, 105],
  [59, 111],
];
/* 停電でちらつく時間 */
const BLACKOUTS: Point[] = [
  [2.2, 2.35],
  [2.45, 2.55],
  [3.85, 3.95],
];

export function draw(g: CanvasRenderingContext2D, t: number) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const sprite = (s: Sprite, x: number, y: number, size: number, one?: string) =>
    s.map.forEach((row, dy) =>
      [...row].forEach((key, dx) => {
        if (key !== ".") rect(x + dx * size, y + dy * size, size, size, one ?? s.colors[key] ?? "transparent");
      }),
    );
  const dots = (rows: string[], x: number, y: number, color: string) =>
    rows.forEach((row, dy) =>
      [...row].forEach((on, dx) => {
        if (on === "1") rect(x + dx, y + dy, 1, 1, color);
      }),
    );
  const poly = (points: Point[]) => {
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };

  const door = t < 2.6 ? 0 : t < 3.2 ? (t - 2.6) / 0.6 : t < 6.2 ? 1 : t < 6.6 ? 1 - (t - 6.2) / 0.4 : 0;
  const two = t >= 4 && t < 7.4;
  const breath = Math.floor(t * 1.4) % 2;
  const blink = Math.floor(t * 6) % 2 === 1;
  const eyes = door > 0.9 && t > 4.3 && !(t > 5.1 && t < 5.25);

  rect(0, 0, WIDTH, 96, "#161f3f");
  rect(0, 96, WIDTH, 24, "#222c52");
  rect(0, 96, WIDTH, 1, "#4a5c8e");

  /* 窓と月 */
  rect(8, 8, 36, 28, "#6b7aa6");
  rect(10, 10, 32, 24, "#0b1122");
  rect(32, 13, 6, 6, "#ffe9b0");
  rect(30, 12, 4, 5, "#0b1122");
  const stars: Point[] = [[14, 14], [22, 20], [17, 28], [37, 27]];
  stars.forEach(([x, y], i) => {
    if ((Math.floor(t * 3) + i) % 5) rect(x, y, 1, 1, "#cdd5ee");
  });
  rect(25, 10, 1, 24, "#6b7aa6");

  /* 時計 */
  const amber = two ? "#ff7a72" : "#ffb547";
  const [hour, ten, one] = two ? (["2", "0", "0"] as const) : (["1", "5", "9"] as const);
  rect(68, 6, 30, 13, "#0b1122");
  dots(DIGITS[hour], 73, 10, amber);
  if (two || Math.floor(t * 2) % 2) {
    rect(78, 11, 1, 1, amber);
    rect(78, 13, 1, 1, amber);
  }
  dots(DIGITS[ten], 81, 10, amber);
  dots(DIGITS[one], 86, 10, amber);

  /* ドアと人影 */
  rect(138, 36, 30, 60, "#56678f");
  rect(140, 38, 26, 58, "#39466e");
  rect(160, 66, 3, 3, "#ffd54a");
  if (door > 0) {
    const w = Math.round(26 * door);
    rect(140, 38, w, 58, "#f3dc9a");
    g.fillStyle = "rgba(243,220,154,.22)";
    g.beginPath();
    poly([[140, 96], [140 + w, 96], [140 + w - 22, 120], [106, 120]]);
    g.fill();
  }
  if (door > 0.9) {
    const black = "#0b0d18";
    sprite(shadow, 141, 48, 2, black);
    rect(146, 70, 14, 16, black);
    rect(143, 72, 3, 12, black);
    rect(160, 72, 3, 12, black);
    rect(147, 86, 5, 10, black);
    rect(154, 86, 5, 10, black);
  }

  /* サーバー */
  [52, 78, 104].forEach((x, rack) => {
    rect(x, 42, 20, 54, "#56678f");
    rect(x + 1, 43, 18, 52, "#17213c");
    for (let i = 0; i < 6; i++) {
      rect(x + 3, 46 + i * 8, 14, 5, "#2b3a62");
      rect(x + 13, 47 + i * 8, 2, 2, (Math.floor(t * 4) + i * 3 + rack) % 5 ? "#6fd8b6" : "#2f6b5c");
    }
  });

  /* サーバーの上の猫 */
  rect(105, 37 + breath, 18, 5 - breath, "#fff6e8");
  rect(106, 37 + breath, 4, 3, "#f2ae5f");
  rect(116, 37 + breath, 5, 3, "#4b4650");
  rect(121, 38, 3, 7 + (Math.floor(t) % 2), "#f2ae5f");
  sprite(two ? catSurprise : catSleepy, 105, 26 + (two ? -1 : breath), 1);

  /* 当直の先輩と机。先輩はプロローグと同じ絵で、机の板が足を隠す */
  const look = { ...CAST.senpai.look, mood: two ? "surprise" : "sleepy" } as const;
  person((x, y, w, h, color) => rect(x + 25 - CX, y + 58 - TOP, w, h, color), look, t);
  rect(4, 88, 52, 4, "#8a6a4a");
  rect(7, 92, 46, 18, "#5a4230");
  rect(7, 92, 3, 22, "#6a4f38");
  rect(50, 92, 3, 22, "#6a4f38");
  rect(38, 73, 18, 13, "#8fa0c8");
  rect(40, 75, 14, 9, two ? (blink ? "#7a2e3a" : "#5c222e") : "#1f5e4a");
  rect(45, 86, 4, 2, "#6b7aa6");
  rect(9, 83, 5, 5, "#e9edf8");
  if (!two && t < 4) {
    const rise = Math.floor(t * 2) % 3;
    dots(SLEEP, 38 + rise, 62 - rise * 3, "#cdd5ee");
  }
  if (two) {
    rect(40, 58, 2, 7, "#ff7a72");
    rect(40, 67, 2, 2, "#ff7a72");
  }

  /* 影が消えた後の紙切れ */
  if (t > 7.4) {
    rect(128, 106, 12, 9, "#f4e9c1");
    for (let i = 0; i < 3; i++) rect(130, 108 + i * 2, 8, 1, "#8a6a3a");
    if (Math.floor(t * 4) % 2) dots(ALERT, 132, 96, "#ffb547");
  }

  /* 暗がり。机の明かりと開いたドアだけが明るい */
  g.fillStyle = "rgba(4,6,16,.42)";
  g.beginPath();
  g.rect(0, 0, WIDTH, HEIGHT);
  poly([[22, 44], [2, 116], [64, 116], [42, 44]]);
  if (door > 0) poly([[138, 36], [106, 120], [168, 120], [168, 36]]);
  g.fill("evenodd");

  /* 暗がりでも光る目とランプ */
  if (eyes) {
    rect(147, 58, 2, 2, "#fff");
    rect(156, 58, 2, 2, "#fff");
  }
  if (two) rect(91, 55, 2, 2, blink ? "#ff5d5d" : "#7a2e3a");

  /* 猫の吹き出し。暗がりに沈まないように後で描く */
  if (two && t < 6.6) {
    rect(64, 22, 36, 14, "#f4e9c1");
    rect(100, 29, 3, 2, "#f4e9c1");
    dots(MEOW, 70, 25, "#3a2a10");
  }

  /* ドアから机へ向かう足あと */
  const steps = Math.max(0, Math.floor((t - 6.6) * 3.5));
  FOOTPRINTS.slice(0, steps).forEach(([x, y]) => {
    rect(x, y, 5, 3, "#9fd8ff");
    rect(x - 3, y, 2, 3, "#9fd8ff");
  });

  /* 窓の外の目 */
  if (t > 9.4 && t < 10.6) {
    rect(16, 22, 2, 2, "#fff");
    rect(24, 22, 2, 2, "#fff");
  }
  if (BLACKOUTS.some(([from, to]) => t > from && t < to)) rect(0, 0, WIDTH, HEIGHT, "rgba(0,0,0,.75)");
}
