"use client";

import { useEffect, useRef, useState } from "react";
import { draw, HEIGHT, logAt, LOOP, STILL, WIDTH } from "./scene";
import styles from "./title.module.css";

const STEP = 0.1;

/** 夜の当直室の絵と、下で流れるログ。動きを減らす設定では1枚の絵にする。 */
export function NightScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let first: ReturnType<typeof setTimeout> | undefined;
    // 表示している間に設定が変わっても合わせる
    const apply = () => {
      clearInterval(timer);
      clearTimeout(first);
      if (reduce?.matches) first = setTimeout(() => setT(STILL));
      else timer = setInterval(() => setT((now) => (now + STEP) % LOOP), STEP * 1000);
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
    const node = canvas.current;
    const g = node?.getContext("2d");
    if (!node || !g) return;
    const paint = () => draw(g, t, getComputedStyle(node).fontFamily);
    paint();
    // 1枚だけの時も、字が届いたら描き直す
    let stale = false;
    document.fonts?.ready.then(() => !stale && paint());
    return () => {
      stale = true;
    };
  }, [t]);

  return (
    <>
      <canvas
        ref={canvas}
        className={styles.scene}
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label="夜のサーバー室。当直の先輩と三毛猫、ドアに立つ人影"
      />
      {/* 繰り返し流れる飾りなので、読み上げない */}
      <div className={styles.log} aria-hidden="true">
        {logAt(t).map((line, i) => (
          <div key={i} className={styles[line.tone]}>
            {line.text}
          </div>
        ))}
      </div>
    </>
  );
}
