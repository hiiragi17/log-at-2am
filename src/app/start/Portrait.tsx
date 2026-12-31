"use client";

import { useEffect, useRef } from "react";
import type { Profile } from "@/lib/profile";
import { draw, HEIGHT, WIDTH } from "./draw";
import styles from "./start.module.css";
import { useClock } from "./useClock";

/** 動きを減らす設定の時に見せる瞬間。猫は座っていて、目は開いている */
const STILL = 4;

export function Portrait({ profile }: { profile: Profile }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const t = useClock(STILL);

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    draw(
      (x, y, w, h, color) => {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
      },
      profile,
      t,
    );
  }, [profile, t]);

  return <canvas ref={canvas} className={styles.stage} width={WIDTH} height={HEIGHT} role="img" aria-label="サーバー室に立つあなたと三毛猫" />;
}
