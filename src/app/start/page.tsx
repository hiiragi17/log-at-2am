import type { Metadata } from "next";
import Link from "next/link";
import { Setup } from "./Setup";
import styles from "./start.module.css";

export const metadata: Metadata = {
  title: "はじめに | ログは2時に鳴く",
};

export default function Start() {
  return (
    <main className={styles.start}>
      <p>
        <Link href="/">← トップへ</Link>
      </p>
      <h1>今夜の当直は、どんな人？</h1>
      <Setup />
    </main>
  );
}
