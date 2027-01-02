"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, useTransition } from "react";
import { defaultProfile, getProfile, subscribeProfile } from "@/lib/profile";
import type { PublicTraining } from "@/story/training";
import { ItemBody } from "../night/ItemBody";
import night from "../night/night.module.css";
import { Terms, textsOf } from "../night/Terms";
import { CAST, myLook } from "../prologue/cast";
import { Portrait } from "../prologue/Portrait";
import styles from "../prologue/prologue.module.css";
import { Stage } from "../prologue/Stage";
import { answerTraining } from "./actions";

export function Training({ training, version }: { training: PublicTraining; version: string }) {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const [index, setIndex] = useState(0);
  const [miss, setMiss] = useState("");
  const [pending, start] = useTransition();
  const step = training.steps[index]!;
  const last = index === training.steps.length - 1;
  const senpai = CAST.senpai;
  const mood = miss ? "sleepy" : step.mood;

  const choose = (choice: string) =>
    start(async () => {
      try {
        const result = await answerTraining(version, index, choice);
        if (result.ok) {
          setMiss("");
          setIndex(index + 1);
        } else setMiss(result.miss);
      } catch {
        setMiss("通信に失敗しました。もう一度選んでください。");
      }
    });

  return (
    <>
      <h1>{training.title}</h1>
      <p className={styles.count}>
        {index + 1} / {training.steps.length}
      </p>

      <Stage
        scene={{ people: step.scene === "leave" ? ["you"] : ["senpai", "you"], event: step.scene }}
        looks={{ senpai: { ...senpai.look, mood }, you: { ...myLook(profile), mood: profile.mood } }}
        speaker="senpai"
      />

      {step.show.length > 0 && (
        <div className={`${night.body} ${styles.screen}`}>
          <ItemBody body={step.show} markErrors />
        </div>
      )}

      <div aria-live="polite">
        <div key={index} className={styles.say}>
          <Portrait look={senpai.look} mood={step.mood} label={senpai.name} />
          <p>
            <b>{senpai.name}</b>
            {step.say}
          </p>
        </div>
        {miss && (
          <div role="alert" className={styles.say}>
            <Portrait look={senpai.look} mood="sleepy" label={senpai.name} />
            <p>
              <b>{senpai.name}</b>
              {miss}
            </p>
          </div>
        )}
      </div>

      <Terms key={`terms-${index}`} terms={training.terms} text={textsOf([step.say, step.show, miss, step.question?.text, step.question?.choices.map((c) => c.label)]).join("\n")} />

      <div className={styles.choices}>
        {step.question && (
          <>
            <h2>{step.question.text}</h2>
            {step.question.choices.map((choice) => (
              <button key={choice.id} type="button" disabled={pending} onClick={() => choose(choice.id)}>
                {choice.label}
              </button>
            ))}
          </>
        )}
        {last && (
          <Link href="/mypage" className={styles.go}>
            マイページへ
          </Link>
        )}
        {!last && (
          <p className={styles.skip}>
            <Link href="/mypage">研修を飛ばす</Link>
          </p>
        )}
      </div>
    </>
  );
}
