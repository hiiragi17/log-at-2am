/*
 * 当直画面の上の絵。お客さん → ALB → app → DB の並び。
 * 絵は夜の中身によらず同じで、原因を教えない。
 */
export const WIDTH = 180;
export const HEIGHT = 72;
/** 動きを減らす設定の時に見せる瞬間 */
export const STILL = 2.6;

export type Scene = {
  dawn?: boolean;
  /** 何か調べた後は、霧が晴れて奥が見える */
  found: boolean;
  /** 間違えた回数。帰っていく人の数になる */
  wrong: number;
};

const COATS = ["#ff9e8a", "#7fc8ff", "#c9a2ff", "#8fe0a0", "#ffd166"];
const NIGHT_SKY = ["#0b1122", "#0d142a", "#101a33", "#13203d", "#172647", "#1b2c50"];
const DAWN_SKY = ["#3b4a86", "#5a5f9c", "#8b6f9e", "#c77f8a", "#f0a070", "#ffc98a"];
type Point = [number, number];

const MOON: Point[] = [
  [164, 4],
  [163, 3],
  [162, 3],
  [162, 3],
  [162, 3],
  [163, 3],
  [164, 4],
];
const coat = (i: number) => COATS[i % COATS.length] ?? "#ffd166";
/** 霧の出る範囲 */
const FOG: Point[] = [
  [70, 116],
  [116, WIDTH],
];
const QUESTION = ["111", "001", "010", "000", "010"];

export function draw(g: CanvasRenderingContext2D, t: number, { dawn, found, wrong }: Scene) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const tick = (rate: number) => Math.floor(t * rate);

  (dawn ? DAWN_SKY : NIGHT_SKY).forEach((color, i) => rect(0, i * 10, WIDTH, 10, color));
  if (dawn) {
    rect(146, 44, 18, 16, "#ffe39a");
    rect(150, 40, 10, 4, "#ffe39a");
  } else {
    for (let i = 0; i < 22; i++) {
      if ((tick(2) + i) % 9) rect((i * 47 + 11) % 178, (i * 29 + 3) % 26, 1, 1, "#9eaaca");
    }
    MOON.forEach(([x, w], i) => rect(x, 5 + i, w, 1, "#ffe9b0"));
  }

  /* 街のビル */
  for (let i = 0; i < 12; i++) {
    const x = i * 16 - 4;
    const h = 10 + ((i * 7) % 17);
    rect(x, 58 - h, 13, h, dawn ? "#4a3d66" : "#0a1020");
    for (let j = 0; j < h - 4; j += 5) {
      for (let k = 2; k < 11; k += 4) {
        if ((i + j + k) % 5 === 0) rect(x + k, 60 - h + j, 2, 2, dawn ? "#8a7aa8" : "#8a6a2a");
      }
    }
  }
  rect(0, 58, WIDTH, 14, "#26345c");
  rect(0, 58, WIDTH, 1, "#4a5c8e");
  for (let x = 0; x < WIDTH; x += 12) rect(x, 65, 6, 1, "#3a4a76");

  /* ALB の門 */
  rect(82, 30, 4, 30, "#8fa0c8");
  rect(102, 30, 4, 30, "#8fa0c8");
  rect(80, 26, 28, 6, "#ffb547");
  rect(80, 31, 28, 1, "#9a6200");
  rect(86, 32, 16, 28, "#243a5e");
  rect(86, 32, 16, 3, "#6b7aa6");

  /* サーバー2台と DB */
  [122, 140].forEach((x, n) => {
    rect(x, 28, 14, 32, "#56678f");
    rect(x + 1, 29, 12, 30, "#17213c");
    for (let i = 0; i < 5; i++) {
      const y = 32 + i * 5;
      const on = (tick(4) + i * 3 + n) % 4;
      rect(x + 2, y, 10, 3, "#2b3a62");
      rect(x + 9, y + 1, 2, 1, dawn ? (on ? "#6fd8b6" : "#2f6e5e") : on ? "#7fc8ff" : "#35507a");
    }
  });
  rect(161, 40, 14, 18, "#8fa0c8");
  rect(163, 38, 10, 2, "#b9c6e8");
  rect(163, 58, 10, 2, "#6b7aa6");
  rect(161, 45, 14, 1, "#4a5c8e");
  rect(161, 51, 14, 1, "#4a5c8e");

  /* お客さん */
  const person = (x: number, y: number, color: string, step: number, left: boolean) => {
    rect(x + 1, y, 3, 3, "#f2c9a0");
    rect(x + 1, y, 3, 1, "#3a2a2a");
    rect(x, y + 3, 5, 4, color);
    rect(x + (left ? 0 : 4), y + 1, 1, 1, "#222");
    rect(x + (step ? 0 : 1), y + 7, 1, 2, "#cdd5ee");
    rect(x + (step ? 4 : 3), y + 7, 1, 2, "#cdd5ee");
  };
  if (dawn) {
    for (let i = 0; i < 5; i++) person(((t * 16 + i * 26) % 130) - 6, 50 + (i % 2) * 3, coat(i), (tick(6) + i) % 2, false);
  } else {
    /* 門の前に行列を作って待つ */
    const stop = found ? 96 : 56;
    for (let i = 4; i >= 0; i--) {
      const x = stop - 6 - i * 9;
      const y = 50 + (i % 2) * 3 + ((tick(2) + i) % 4 === 0 ? -1 : 0);
      person(x, y, coat(i), 0, false);
      if (i === 0 && t % 1.6 < 1) {
        rect(x + 2, y - 8, 1, 4, "#ff7a72");
        rect(x + 2, y - 3, 1, 1, "#ff7a72");
      }
    }
    /* 外した回数だけ、帰っていく人 */
    for (let i = 0; i < Math.min(wrong, 3); i++) {
      const u = (t * 0.12 + i * 0.33) % 1;
      person(stop - 8 - (stop + 4) * u, 59, "#7d86a6", (tick(6) + i) % 2, true);
    }
  }

  /* 調べる前は、奥が霧で見えない */
  if (!dawn && !found) {
    FOG.forEach(([from, to]) => {
      for (let y = 14; y < 58; y += 2) {
        for (let x = from; x < to; x += 2) rect(x, y, 2, 2, (x + y + tick(3) * 2) % 8 < 4 ? "#141e3a" : "#1d2a4c");
      }
      const left = (from + to) / 2 - 3;
      QUESTION.forEach((row, y) =>
        [...row].forEach((on, x) => {
          if (on === "1") rect(left + x * 2, 28 + y * 2, 2, 2, "#ffb547");
        }),
      );
    });
  }

  /* 紙ふぶき */
  if (dawn) {
    for (let i = 0; i < 28; i++) {
      rect((i * 31 + Math.sin(t * 2 + i) * 4 + WIDTH) % WIDTH, (t * 14 + i * 13) % 62, 2, 2, coat(i));
    }
  }
}
