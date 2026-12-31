"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  defaultProfile,
  displayName,
  getProfile,
  HAIRS,
  NAME_MAX,
  PALETTE,
  saveProfile,
  subscribeProfile,
  type Profile,
} from "@/lib/profile";
import { Face } from "./Face";
import styles from "./start.module.css";

const COLORS = [
  ["hair", "髪の色"],
  ["skin", "肌の色"],
  ["cloth", "服の色"],
] as const;

export function Setup() {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const set = (change: Partial<Profile>) => saveProfile({ ...getProfile(), ...change });

  return (
    <>
      <div className={styles.profile}>
        <Face profile={profile} label="あなたの姿" className={styles.face} />
        <p>
          <b>{displayName(profile)}</b>
          <small>新人当直</small>
        </p>
      </div>

      <h2>名前</h2>
      <input
        type="text"
        aria-label="名前"
        placeholder="あなた"
        autoComplete="off"
        maxLength={NAME_MAX}
        value={profile.name}
        onChange={(e) => set({ name: e.target.value })}
      />
      <p className={styles.note}>{NAME_MAX}文字まで。物語の中で呼ばれます。</p>

      <h2>髪型</h2>
      <div className={styles.picks}>
        {HAIRS.map(([value, name]) => (
          <button key={value} type="button" aria-pressed={profile.style === value} onClick={() => set({ style: value })}>
            {name}
          </button>
        ))}
      </div>

      {COLORS.map(([key, title]) => (
        <section key={key}>
          <h2>{title}</h2>
          <div className={styles.picks}>
            {PALETTE[key].map((color, i) => (
              <button
                key={color}
                type="button"
                aria-label={`${title} ${i + 1}`}
                aria-pressed={profile[key] === color}
                style={{ background: color }}
                onClick={() => set({ [key]: color })}
              />
            ))}
          </div>
        </section>
      ))}

      <Link href="/night" className={styles.go}>
        この姿で始める
      </Link>
      <p className={styles.note}>名前は空のままでも始められます。名前と見た目は、この端末にだけ保存します。</p>
    </>
  );
}
