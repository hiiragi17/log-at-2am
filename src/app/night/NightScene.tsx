"use client";

import { useEffect, useRef, useState } from "react";
import { draw, HEIGHT, STILL, WIDTH, type Scene } from "./scene";
import styles from "./night.module.css";

const STEP = 0.1;

/** 当直画面の上の絵。飾りなので読み上げない。動きを減らす設定では1枚の絵にする。 */
export function NightScene({ dawn, found, wrong }: Scene) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState(STILL);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    // 表示している間に設定が変わっても合わせる
    const apply = () => {
      clearInterval(timer);
      if (!reduce?.matches) timer = setInterval(() => setT((now) => now + STEP), STEP * 1000);
    };
    apply();
    reduce?.addEventListener("change", apply);
    return () => {
      reduce?.removeEventListener("change", apply);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (g) draw(g, t, { dawn, found, wrong });
  }, [t, dawn, found, wrong]);

  return (
    <div className={styles.scene} aria-hidden="true">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} />
      <b style={{ left: "12%" }}>お客さん</b>
      <b style={{ left: "52.2%" }}>ALB</b>
      <b style={{ left: "76.5%" }}>app</b>
      <b style={{ left: "93.3%" }}>DB</b>
    </div>
  );
}
