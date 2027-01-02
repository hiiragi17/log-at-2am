"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { voice } from "@/lib/sound";
import { defaultProfile, getProfile, cutName, subscribeProfile } from "@/lib/profile";
import type { Story } from "@/story/schema";
import { CAST, myLook } from "./cast";
import { Portrait } from "./Portrait";
import styles from "./prologue.module.css";
import { Stage } from "./Stage";
import { sceneAt, type Actor } from "./stage";
import type { Look } from "../start/draw";

type Props = {
  story: Story;
  /** 最後の行の下に出すボタン */
  done: ReactNode;
  /** 途中で飛ばすためのボタン */
  skip: ReactNode;
};

/** 会話を1行ずつ見せる。プロローグと、夜の前後の会話で使う */
export function StoryPlayer({ story, done, skip }: Props) {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const [index, setIndex] = useState(0);
  const line = story.lines[index]!;
  const last = index === story.lines.length - 1;

  const myName = cutName(profile.name.trim());
  // 名前を決めていない人は「新人さん」「君」と呼ぶか、呼びかけを省く。記号を含む名前でも、そのまま出す
  // まとめて1回で置き換えるので、名前に {call} などが入っていても、そのまま出る
  const names: Record<string, string> = {
    "{name}": myName || "新人",
    "{you}": myName || "君",
    "{call}": myName ? `${myName}、` : "",
  };
  const text = line.text.replace(/\{(?:name|you|call)\}/g, (key) => names[key]!);

  // 話し手が変わるたびに、声を鳴らす
  const talker = line.who === "paper" ? "paper" : "mood" in line ? line.who : null;
  useEffect(() => {
    if (talker) voice(talker);
  }, [index, talker]);

  const speaker = () => {
    if (!("mood" in line)) return null;
    if (line.who === "log") return { name: "ログ", look: undefined };
    if (line.who === "you") return { name: myName || "あなた", look: myLook(profile) };
    return CAST[line.who];
  };
  const who = speaker();

  // Enter か Space でも進む。ボタンやリンクの上では、そちらの動きに任せる
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
      if (e.target instanceof Element && e.target.closest("a, button")) return;
      e.preventDefault();
      setIndex((now) => Math.min(now + 1, story.lines.length - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [story]);

  const scene = sceneAt(story, index);
  const actor = "mood" in line ? line.who : null;
  const looks: Partial<Record<Actor, Look>> = Object.fromEntries(
    scene.people.map((id) => {
      const base = id === "you" ? myLook(profile) : CAST[id].look;
      const mood = actor === id && "mood" in line ? line.mood : id === "you" ? profile.mood : "calm";
      return [id, { ...base, mood }];
    }),
  );

  return (
    <>
      <h1>{story.title}</h1>
      <p className={styles.count}>
        {index + 1} / {story.lines.length}
      </p>

      {/* 絵か吹き出しのタップで進む。▼ はキーボードと読み上げ用も兼ねていて、押すとここへ伝わる */}
      <div className={last ? undefined : styles.tap} onClick={last ? undefined : () => setIndex(index + 1)}>
        <Stage scene={scene} looks={looks} speaker={actor} />

        <div className={styles.scene}>
          {/* ▼ は吹き出しの右下に重ねる。行が変わっても残るので、フォーカスが外れない */}
          <div className={styles.balloon}>
            <div aria-live="polite">
              {who && "mood" in line ? (
                <div key={index} className={line.who === "you" ? `${styles.say} ${styles.mine}` : styles.say}>
                  <Portrait look={who.look} mood={line.mood} label={who.name} />
                  <p>
                    <b>{who.name}</b>
                    {text}
                  </p>
                </div>
              ) : (
                <p key={index} className={styles[line.who]}>
                  {text}
                </p>
              )}
            </div>
            {!last && (
              <button type="button" className={[styles.more, line.who === "you" && styles.moreMine, line.who === "paper" && styles.moreOnPaper].filter(Boolean).join(" ")} aria-label="つづき">
                ▼
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        {last && <div className={styles.actions}>{done}</div>}
        <div className={styles.sub}>
          {index > 0 && (
            <button type="button" className={styles.skipButton} onClick={() => setIndex(index - 1)}>
              1行戻る
            </button>
          )}
          {!last && <span className={styles.skip}>{skip}</span>}
        </div>
      </div>
    </>
  );
}

/** review は、マイページのふりかえるから読み返している時。研修へは進まない */
export function Prologue({ story, review = false }: { story: Story; review?: boolean }) {
  const next = review ? "/mypage" : "/training";
  return (
    <StoryPlayer
      story={story}
      done={
        <Link href={next} className={styles.go}>
          {review ? "マイページへ" : "先輩と練習する"}
        </Link>
      }
      skip={<Link href={next}>{review ? "読むのをやめる" : "会話を飛ばす"}</Link>}
    />
  );
}
