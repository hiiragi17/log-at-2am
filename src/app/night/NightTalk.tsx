"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { StoryPlayer } from "../prologue/Prologue";
import styles from "../prologue/prologue.module.css";
import { toStory, type TalkLine } from "./talk";

type Props = {
  title: string;
  lines: TalkLine[];
  doneLabel: string;
  onDone: () => void;
  /** 会話の途中でも知らせること */
  notice?: ReactNode;
};

export function NightTalk({ title, lines, doneLabel, onDone, notice }: Props) {
  const done = () => {
    window.scrollTo?.(0, 0);
    onDone();
  };
  return (
    <main className={styles.prologue}>
      <p>
        <Link href="/mypage">マイページ</Link>
      </p>
      {notice}
      <StoryPlayer
        story={toStory(title, lines)}
        done={
          <button type="button" className={styles.next} onClick={done}>
            {doneLabel}
          </button>
        }
        skip={
          <button type="button" className={styles.skipButton} onClick={done}>
            会話を飛ばす
          </button>
        }
      />
    </main>
  );
}
