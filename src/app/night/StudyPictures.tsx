"use client";

import { useEffect, useRef } from "react";
import styles from "./study.module.css";
import { drawLines, drawMultiply, linesHeight, MAX_DOTS, multiplyHeight, WIDTH, type Lines, type Multiply } from "./studyPictures";

function Picture({ height, label, draw }: { height: number; label: string; draw: (g: CanvasRenderingContext2D) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (g) draw(g);
  });

  return <canvas ref={canvas} className={styles.queue} width={WIDTH} height={height} role="img" aria-label={label} />;
}

export function LinesPicture(lines: Lines) {
  const { lengths, picked, right } = lines;
  const result = picked === null ? "" : `。${picked + 1}行目を調べて、${right ? "当たりです" : "違いました"}`;
  return (
    <Picture height={linesHeight(lengths.length)} label={`画面のログ${lengths.length}行を、猫が見ています${result}`} draw={(g) => drawLines(g, lines)} />
  );
}

export function MultiplyPicture({ name, ...multiply }: Multiply & { name: string }) {
  const { values, limit, checked } = multiply;
  const [groups = 0, ...rest] = values;
  const size = rest.reduce((n, v) => n * v, 1);
  const total = groups * size;
  if (total > MAX_DOTS) return null;
  // 確かめる前は、合計を言わない (画面の「？」と合わせる)
  const result = !checked ? "" : total <= limit ? "。全部が上限に入りました" : `。${total - limit}個があふれています`;
  return (
    <>
      <Picture height={multiplyHeight(values)} label={`${name}${groups}つ分のまとまりに、点が${size}個ずつ${result}`} draw={(g) => drawMultiply(g, multiply)} />
      <p className={styles.legend}>
        {checked ? "緑：上限に入る分　赤：あふれた分" : `まとまりは「${name}」、点は1つ分です`}
      </p>
    </>
  );
}
