"use client";

import Link from "next/link";
import { StoryPlayer } from "../prologue/Prologue";
import styles from "../prologue/prologue.module.css";
import { toStory, type TalkLine } from "./talk";

type Props = { title: string; lines: TalkLine[]; doneLabel: string; onDone: () => void };

export function NightTalk({ title, lines, doneLabel, onDone }: Props) {
  const done = () => {
    window.scrollTo?.(0, 0);
    onDone();
  };
  return (
    <main className={styles.prologue}>
      <p>
        <Link href="/mypage">マイページ</Link>
      </p>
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
