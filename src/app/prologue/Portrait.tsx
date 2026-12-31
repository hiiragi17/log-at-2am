"use client";

import { useEffect, useRef } from "react";
import { catSleepy, catSurprise } from "../title/sprites";
import { CX, person, TOP, type Look, type Mood } from "../start/draw";
import styles from "./prologue.module.css";

/** 立ち姿の顔まわりだけを切り出した絵。猫は look なしで呼ぶ */
export function Portrait({ look, mood, label }: { look?: Omit<Look, "mood">; mood: Mood; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = look ? 34 : 16;

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, size, size);
    const rect = (x: number, y: number, w: number, h: number, color: string) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    if (look) {
      person((x, y, w, h, color) => rect(x - (CX - 17), y - (TOP - 4), w, h, color), { ...look, mood }, 0);
    } else {
      const cat = mood === "surprise" ? catSurprise : catSleepy;
      cat.map.forEach((row, y) =>
        [...row].forEach((key, x) => key !== "." && rect(x + 1, y + 2, 1, 1, cat.colors[key]!)),
      );
    }
  }, [look, mood, size]);

  return <canvas ref={canvas} className={styles.portrait} width={size} height={size} role="img" aria-label={label} />;
}
