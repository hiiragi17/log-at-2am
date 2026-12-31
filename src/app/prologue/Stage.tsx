"use client";

import { useEffect, useRef } from "react";
import { useClock } from "../start/useClock";
import type { Look } from "../start/draw";
import styles from "./prologue.module.css";
import { drawStage, HEIGHT, WIDTH, type Actor, type Scene } from "./stage";

/** 動きを減らす設定の時に見せる瞬間 */
const STILL = 4;

type Props = { scene: Scene; looks: Partial<Record<Actor, Look>>; speaker: Actor | "log" | null };

export function Stage({ scene, looks, speaker }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const t = useClock(STILL);

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    drawStage(
      (x, y, w, h, color) => {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
      },
      scene,
      looks,
      speaker,
      t,
    );
  });

  // 中身はせりふと地の文で伝わるので、読み上げない
  return <canvas ref={canvas} className={styles.stage} width={WIDTH} height={HEIGHT} aria-hidden="true" />;
}
