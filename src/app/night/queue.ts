/*
 * 予習の窓口ゲームの絵。上に窓口、下に順番を待つ店員の列。
 * 店員は窓口へ順に並ぶので、同じ段の店員は同じ秒数だけ待つ。
 */
export const WIDTH = 168;
const TOP = 24;
const ROW = 14;
const GUTTER = 18;

export type Queue = {
  staff: number;
  windows: number;
  /** 窓口の数の上限。閉じている窓口も描く */
  max: number;
  use: number;
  wait: number;
  opened: boolean;
};

/** 待ちきれる段の数。これより後ろに並ぶ店員がいる時だけ、線を引く */
const limit = ({ use, wait }: Queue) => Math.floor(wait / use) + 1;
export const hasLine = (queue: Queue) => limit(queue) < Math.ceil(queue.staff / queue.windows);

export const height = (staff: number) => TOP + staff * ROW + 2;

const DIGITS = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];
const HAIR = ["#3b2f2f", "#6b4a2b", "#22263a", "#c8893a"];
const SHIRT = { idle: "#9eaaca", free: "#6fd8b6", waited: "#ffd166", error: "#ff7a72" };

export function draw(g: CanvasRenderingContext2D, queue: Queue) {
  const { staff, windows, max, use, wait, opened } = queue;
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const number = (value: number, right: number, y: number, color: string) => {
    [...String(value)].reverse().forEach((d, n) => {
      [...DIGITS[Number(d)]!].forEach((on, i) => {
        if (on === "1") rect(right - 3 - n * 4 + (i % 3), y + Math.floor(i / 3), 1, 1, color);
      });
    });
  };

  rect(0, 0, WIDTH, height(staff), "#0b1122");

  // 窓口。開いていないものはシャッターを下ろす
  const slot = (WIDTH - GUTTER) / max;
  const left = (column: number) => GUTTER + column * slot + (slot - 10) / 2;
  for (let i = 0; i < max; i++) {
    const x = left(i);
    const open = i < windows;
    rect(x, 2, 10, 16, open ? "#ffb547" : "#304066");
    rect(x + 1, 4, 8, 13, open ? "#17213c" : "#243052");
    if (open) {
      // DB の円柱
      rect(x + 2, 7, 6, 8, "#7fc8ff");
      for (const y of [9, 12]) rect(x + 2, y, 6, 1, "#35507a");
    } else {
      for (let y = 7; y < 17; y += 3) rect(x + 1, y, 8, 1, "#1b2542");
    }
    rect(x, 18, 10, 2, "#8fa0c8");
  }

  // この線より後ろに並ぶと、エラーになる
  if (hasLine(queue)) {
    for (let x = GUTTER; x < WIDTH; x += 6) rect(x, TOP + limit(queue) * ROW - 2, 3, 1, "#ff7a72");
  }

  for (let i = 0; i < staff; i++) {
    const depth = Math.floor(i / windows);
    const seconds = depth * use;
    const mood = !opened ? "idle" : seconds > wait ? "error" : seconds === 0 ? "free" : "waited";
    const x = Math.round(left(i % windows));
    const y = TOP + depth * ROW;

    rect(x + 2, y, 6, 2, HAIR[i % HAIR.length]!);
    rect(x + 2, y + 2, 6, 4, "#f2c9a0");
    rect(x + 3, y + 3, 1, 1, "#23202b");
    rect(x + 6, y + 3, 1, 1, "#23202b");
    // 口。エラーの店員は口が開く
    rect(x + 4, y + 5, 2, mood === "error" ? 2 : 1, mood === "error" ? "#7a1f1a" : "#b9776a");
    rect(x + 1, y + 7, 8, 5, SHIRT[mood]);
    if (mood === "error") {
      rect(x + 9, y, 1, 4, SHIRT.error);
      rect(x + 9, y + 5, 1, 1, SHIRT.error);
    }
    // 段の左端に、その段が待った秒数
    if (opened && i % windows === 0) number(seconds, GUTTER - 3, y + 4, SHIRT[mood]);
  }
}
