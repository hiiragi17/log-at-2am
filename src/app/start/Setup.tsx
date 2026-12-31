"use client";

import { useRouter } from "next/navigation";
import { Fragment, useState, useSyncExternalStore } from "react";
import {
  BUILDS,
  CLOTHES,
  defaultProfile,
  cutName,
  displayName,
  getProfile,
  GLASSES,
  HAIRS,
  ITEMS,
  MOODS,
  NAME_MAX,
  PALETTE,
  saveProfile,
  subscribeProfile,
  type Profile,
} from "@/lib/profile";
import { saveMyProfile } from "./actions";
import { Portrait } from "./Portrait";
import styles from "./start.module.css";

const COLORS = [
  ["hair", "髪の色"],
  ["skin", "肌の色"],
  ["cloth", "服の色"],
] as const;

const CHOICES = [
  ["mood", "表情", MOODS],
  ["style", "髪型", HAIRS],
  ["glasses", "眼鏡", GLASSES],
  ["item", "小物", ITEMS],
  ["build", "体格", BUILDS],
  ["wear", "服", CLOTHES],
] as const;

/** edit はマイページからの直し */
export function Setup({ edit = false }: { edit?: boolean }) {
  const router = useRouter();
  // 保存できたら、次の画面に移るまで止めたままにする
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const set = (change: Partial<Profile>) => saveProfile({ ...getProfile(), ...change });

  const go = async () => {
    setSaving(true);
    setFailed(false);
    try {
      if ((await saveMyProfile(getProfile())).ok) return router.push(edit ? "/mypage" : "/prologue");
    } catch (error) {
      console.error(error);
    }
    setSaving(false);
    setFailed(true);
  };

  const colors = (key: keyof typeof PALETTE, title: string) => (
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
  );

  return (
    <>
      <div className={styles.preview}>
        <Portrait profile={profile} />
        <p>
          <b>{displayName(profile)}</b>
          <small>新人当直</small>
        </p>
      </div>

      <fieldset className={styles.fields} disabled={saving}>
        <h2>名前</h2>
        <input
          type="text"
          aria-label="名前"
          placeholder="あなた"
          autoComplete="off"
          value={profile.name}
          // maxLength は「𠮷」や絵文字を2文字と数えるので使わない。日本語入力の途中では切らない
          onChange={(e) => {
            const composing = (e.nativeEvent as InputEvent).isComposing;
            set({ name: composing ? e.target.value : cutName(e.target.value) });
          }}
          onCompositionEnd={(e) => set({ name: cutName(e.currentTarget.value) })}
        />
        <p className={styles.note}>{NAME_MAX}文字まで。物語の中で呼ばれます。</p>

        {CHOICES.map(([key, title, list]) => (
          <Fragment key={key}>
            <section>
              <h2>{title}</h2>
              <div className={styles.picks} role="group" aria-label={title}>
                {list.map(([value, name]) => (
                  <button key={value} type="button" aria-pressed={profile[key] === value} onClick={() => set({ [key]: value })}>
                    {name}
                  </button>
                ))}
              </div>
            </section>
            {/* 眼鏡の色は、眼鏡のすぐ下で、かけた時だけ選ぶ */}
            {key === "glasses" && profile.glasses !== "none" && colors("frame", "眼鏡の色")}
          </Fragment>
        ))}

        {COLORS.map(([key, title]) => colors(key, title))}
      </fieldset>

      {failed && <p role="alert">保存できませんでした。もう一度押してください。</p>}
      <button type="button" className={styles.go} disabled={saving} onClick={go}>
        {edit ? "この姿に直す" : "この姿で始める"}
      </button>
      <p className={styles.note}>名前は空のままでも始められます。名前と見た目は、後からマイページで変えられます。</p>
    </>
  );
}
