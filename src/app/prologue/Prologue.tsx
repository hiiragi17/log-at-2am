"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { defaultProfile, getProfile, NAME_MAX, subscribeProfile } from "@/lib/profile";
import type { Story } from "@/story/schema";
import { CAST, myLook } from "./cast";
import { Portrait } from "./Portrait";
import styles from "./prologue.module.css";
import { Stage } from "./Stage";
import { sceneAt, type Actor } from "./stage";
import type { Look } from "../start/draw";

export function Prologue({ story }: { story: Story }) {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const [index, setIndex] = useState(0);
  const line = story.lines[index]!;
  const last = index === story.lines.length - 1;

  const myName = profile.name.trim().slice(0, NAME_MAX);
  // 名前を決めていない人は「新人さん」と呼ぶ。記号を含む名前でも、そのまま出す
  const text = line.text.replaceAll("{name}", () => myName || "新人");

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

      <Stage scene={scene} looks={looks} speaker={actor} />

      <div aria-live="polite" className={styles.scene}>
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

      <div className={styles.bottom}>
        <div className={styles.actions}>
          {index > 0 && (
            <button type="button" className={styles.back} onClick={() => setIndex(index - 1)}>
              戻る
            </button>
          )}
          {last ? (
            <Link href="/night" className={styles.go}>
              当直をはじめる
            </Link>
          ) : (
            <button type="button" className={styles.next} onClick={() => setIndex(index + 1)}>
              つづき
            </button>
          )}
        </div>
        {!last && (
          <p className={styles.skip}>
            <Link href="/night">会話を飛ばす</Link>
          </p>
        )}
      </div>
    </>
  );
}
