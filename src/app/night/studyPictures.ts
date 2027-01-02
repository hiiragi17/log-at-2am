/*
 * 予習の絵。ログの行選びと、掛け算。
 * 絵は夜の中身によらず、操作した状態だけから描く (どれが正解かは描かない)。
 */
import { catSleepy, catSurprise } from "../title/sprites";

export const WIDTH = 168;
const BG = "#0b1122";
const GOOD = "#6fd8b6";
const BAD = "#ff7a72";

type Rect = (x: number, y: number, w: number, h: number, color: string) => void;

const pen = (g: CanvasRenderingContext2D, height: number): Rect => {
  const rect: Rect = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  rect(0, 0, WIDTH, height, BG);
  return rect;
};

export type Lines = {
  /** 行ごとの文字数。棒の長さにする */
  lengths: number[];
  picked: number | null;
  right: boolean;
  /** 何問目か (0 から) と、全部で何問か */
  round: number;
  rounds: number;
};

const LINE = 8;
export const linesHeight = (count: number) => Math.max(48, count * LINE + 20);

/** 画面に並ぶ行を、猫の「ログ」と虫めがねで調べる */
export function drawLines(g: CanvasRenderingContext2D, { lengths, picked, right, round, rounds }: Lines) {
  const height = linesHeight(lengths.length);
  const rect = pen(g, height);
  const mark = right ? GOOD : BAD;

  // 端末の画面
  rect(4, 4, 112, height - 12, "#304066");
  rect(6, 6, 108, height - 16, "#17213c");
  lengths.forEach((length, i) => {
    const y = 10 + i * LINE;
    const color = picked === i ? mark : "#8fa0c8";
    rect(10, y, 3, 3, picked === i ? mark : "#ffb547");
    rect(16, y, Math.min(80, 16 + length), 3, color);
  });
  if (picked !== null) {
    // 虫めがね
    const y = 8 + picked * LINE;
    rect(100, y, 5, 1, "#e9edf8");
    rect(100, y + 6, 5, 1, "#e9edf8");
    rect(99, y + 1, 1, 5, "#e9edf8");
    rect(105, y + 1, 1, 5, "#e9edf8");
    rect(106, y + 6, 2, 2, "#c8893a");
    rect(108, y + 8, 2, 2, "#c8893a");
  }

  // ログ。外すと目を丸くする
  const cat = picked !== null && !right ? catSurprise : catSleepy;
  const top = height - 30;
  cat.map.forEach((row, y) =>
    [...row].forEach((key, x) => key !== "." && rect(128 + x * 2, top + y * 2, 2, 2, cat.colors[key]!)),
  );
  if (picked !== null) {
    if (right) {
      for (const [x, y] of [[124, top - 6], [140, top - 10], [156, top - 4]] as const) {
        rect(x + 1, y, 1, 3, GOOD);
        rect(x, y + 1, 3, 1, GOOD);
      }
    } else {
      rect(140, top - 12, 3, 7, BAD);
      rect(140, top - 3, 3, 2, BAD);
    }
  }

  // 何問目か
  for (let i = 0; i < rounds; i++) rect(8 + i * 7, height - 5, 4, 3, i < round || (i === round && right) ? GOOD : "#304066");
}

export type Multiply = { values: number[]; limit: number; checked: boolean };

const CELL = 3;
const PER_ROW = 6;
/** 点が多すぎる組み合わせは描かない */
export const MAX_DOTS = 600;

/** 1つ目の数だけまとまりを作り、残りを掛けた数の点を入れる */
function layout([groups = 0, ...rest]: number[]) {
  const size = rest.reduce((n, v) => n * v, 1);
  const columns = Math.min(groups, PER_ROW);
  const width = Math.floor((WIDTH - 4) / columns);
  const across = Math.floor((width - 4) / CELL);
  const height = 10 + Math.ceil(size / across) * CELL + 6;
  return { groups, size, columns, width, across, height };
}

export const multiplyHeight = (values: number[]) => {
  const { groups, columns, height } = layout(values);
  return Math.ceil(groups / columns) * height + 4;
};

export function drawMultiply(g: CanvasRenderingContext2D, { values, limit, checked }: Multiply) {
  const { groups, size, columns, width, across, height } = layout(values);
  const rect = pen(g, multiplyHeight(values));
  for (let i = 0; i < groups; i++) {
    const x = 2 + (i % columns) * width;
    const y = 2 + Math.floor(i / columns) * height;
    // まとまりの箱と、上の小さな機械
    rect(x + 1, y + 7, width - 2, height - 9, "#17213c");
    rect(x + 2, y + 1, 10, 5, "#8fa0c8");
    rect(x + 3, y + 3, 2, 1, "#ffb547");
    for (let j = 0; j < size; j++) {
      // 確かめた後は、上限に入る分と、あふれた分を色で分ける
      const color = !checked ? "#7fc8ff" : i * size + j < limit ? GOOD : BAD;
      rect(x + 3 + (j % across) * CELL, y + 10 + Math.floor(j / across) * CELL, 2, 2, color);
    }
  }
}
