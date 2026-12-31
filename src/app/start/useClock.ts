import { useEffect, useState } from "react";

const STEP = 0.1;

/** 絵を動かすための、開いてからの秒数。動きを減らす設定では still の瞬間で止める */
export function useClock(still: number) {
  const [t, setT] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let first: ReturnType<typeof setTimeout> | undefined;
    // 表示している間に設定が変わっても合わせる
    const apply = () => {
      clearInterval(timer);
      clearTimeout(first);
      if (reduce?.matches) first = setTimeout(() => setT(still));
      else timer = setInterval(() => setT((now) => now + STEP), STEP * 1000);
    };
    apply();
    reduce?.addEventListener("change", apply);
    return () => {
      reduce?.removeEventListener("change", apply);
      clearInterval(timer);
      clearTimeout(first);
    };
  }, [still]);

  return t;
}
