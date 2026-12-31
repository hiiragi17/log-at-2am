"use client";

import { useEffect, useRef, useState } from "react";
import type { Profile } from "@/lib/profile";
import { draw, HEIGHT, WIDTH } from "./draw";
import styles from "./start.module.css";

const STEP = 0.1;
/** 動きを減らす設定の時に見せる瞬間。猫は座っていて、目は開いている */
const STILL = 4;

export function Portrait({ profile }: { profile: Profile }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let first: ReturnType<typeof setTimeout> | undefined;
    const apply = () => {
      clearInterval(timer);
      clearTimeout(first);
      if (reduce?.matches) first = setTimeout(() => setT(STILL));
      else timer = setInterval(() => setT((now) => now + STEP), STEP * 1000);
    };
    apply();
    reduce?.addEventListener("change", apply);
    return () => {
      reduce?.removeEventListener("change", apply);
      clearInterval(timer);
      clearTimeout(first);
    };
  }, []);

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
