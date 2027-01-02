"use client";

import { useEffect, useRef } from "react";
import { draw, hasLine, height, WIDTH, type Queue } from "./queue";
import styles from "./study.module.css";

export function QueuePicture(queue: Queue) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { staff, windows, max, use, wait, opened } = queue;

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (g) draw(g, { staff, windows, max, use, wait, opened });
  }, [staff, windows, max, use, wait, opened]);

  const waits = Array.from({ length: staff }, (_, i) => Math.floor(i / windows) * use);
  const errors = waits.filter((w) => w > wait).length;
  const free = waits.filter((w) => w === 0).length;
  // 絵の中の秒数は読み上げられないので、段ごとの秒数と人数も言葉にする
  const rows = [...new Set(waits)].map((w) => `${w}秒待ち${waits.filter((v) => v === w).length}人`).join("、");
  const label = opened
    ? `すぐ使えた店員${free}人、待った店員${staff - free - errors}人、エラーの店員${errors}人。内訳は${rows}`
    : `窓口${windows}つに、店員${staff}人が並んでいます`;

  return (
    <>
      <canvas ref={canvas} className={styles.queue} width={WIDTH} height={height(staff)} role="img" aria-label={label} />
      <p className={styles.legend}>
        {opened
          ? "緑：すぐ使えた　黄：待った　赤：エラー　数字：待った秒数"
          : hasLine(queue)
            ? "赤い線より後ろに並ぶと、エラーになります"
            : "店を開けて、確かめてみましょう"}
      </p>
    </>
  );
}
