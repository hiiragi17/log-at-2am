"use client";

import { useState } from "react";
import styles from "./title.module.css";

/** 当直の画面 (#7) ができるまで、押すと準備中と知らせる。 */
export function TitleMenu() {
  const [pressed, setPressed] = useState(false);

  return (
    <div className={styles.menu}>
      <button type="button" onClick={() => setPressed(true)}>
        はじめから
      </button>
      <button type="button" className={styles.sub} onClick={() => setPressed(true)}>
        つづきから
      </button>
      <p role="status">{pressed ? "当直の画面は準備中です。" : ""}</p>
    </div>
  );
}
