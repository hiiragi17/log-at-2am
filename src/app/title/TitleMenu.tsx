"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./title.module.css";

/** 記録の保存 (#17) ができるまで、「つづきから」は準備中と知らせる。 */
export function TitleMenu() {
  const [pressed, setPressed] = useState(false);

  return (
    <div className={styles.menu}>
      <Link href="/start" className={styles.start}>
        はじめから
      </Link>
      <button type="button" className={styles.sub} onClick={() => setPressed(true)}>
        つづきから
      </button>
      <p role="status">{pressed ? "記録の保存は準備中です。" : ""}</p>
    </div>
  );
}
