"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SEEN } from "./intro-seen";
import styles from "./title.module.css";

/* 中身は当たりさわりのないログだけにする */
const LINES = [
  { time: "01:59:52", text: "web  GET /health 200" },
  { time: "01:59:55", text: "db   backup ok" },
  { time: "01:59:58", text: "cron log rotate ok" },
  { time: "02:00:00", text: "にゃー" },
];
export const INTRO_MS = 4500;

/** 見たことがあるか、動きを減らす設定なら出さない */
function skipped() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  try {
    return sessionStorage.getItem(SEEN) === "1";
  } catch {
    return false;
  }
}
const subscribe = () => () => {};

/** タイトルの前に数秒流すログ。タップで飛ばせる。同じタブでは一度だけ。 */
export function Intro() {
  const skip = useSyncExternalStore(subscribe, skipped, () => false);
  const [done, setDone] = useState(false);
  const playing = !skip && !done;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(finish, INTRO_MS);
    return () => clearTimeout(timer);
  }, [playing]);

  function finish() {
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      // 保存できない時は、次も流れるだけ
    }
    setDone(true);
  }

  if (!playing) return null;

  return (
    <button
      type="button"
      className={styles.intro}
      onClick={finish}
      // Tab で裏の画面へ移った時は、移った先が見えるように終わらせる
      onBlur={(event) => event.relatedTarget && finish()}
      autoFocus
      data-intro
    >
      {LINES.map((line, i) => (
        <span key={line.time} className={styles.line} style={{ animationDelay: `${i * 0.8}s` }}>
          <span className={styles.time}>{line.time}</span> {line.text}
        </span>
      ))}
      <span className={styles.skip}>タップで飛ばす</span>
    </button>
  );
}
