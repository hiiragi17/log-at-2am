"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { defaultProfile, displayName, getProfile, saveProfile, subscribeProfile } from "@/lib/profile";
import { signOut } from "../auth/actions";
import { Portrait } from "../start/Portrait";
import styles from "../start/start.module.css";

export type NightCard = { night: number; no: string; title: string; open: boolean; cleared: boolean };

/** email が null なのは、ログインが未設定の環境 */
export function MyPage({ nights, email }: { nights: NightCard[]; email: string | null }) {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);

  return (
    <>
      <p>
        <Link href="/">← トップへ</Link>
      </p>
      <h1>マイページ</h1>
      {/* 絵は低く切り出して、夜の一覧がすぐ見えるようにする */}
      <div className={styles.card}>
        <Portrait profile={profile} />
        <p>
          <b>{displayName(profile)}</b>
          <small>新人当直</small>
        </p>
      </div>

      <h2>当直</h2>
      <ul className={styles.links}>
        {nights.map((n) => (
          <li key={n.night}>
            {n.open ? (
              <Link href={n.night === 1 ? "/night" : `/night?n=${n.night}`}>
                {n.no}「{n.title}」<small>{n.cleared ? "復旧ずみ" : "当直へ"}</small>
              </Link>
            ) : (
              // まだ開いていない夜は、題名を出さない
              <p>
                {n.no}「？？？」<small>前の夜を直すと開きます</small>
              </p>
            )}
          </li>
        ))}
      </ul>

      <h2>ふりかえる・設定</h2>
      <ul className={styles.chips}>
        <li>
          <Link href="/prologue">プロローグ「はじめての当直」</Link>
        </li>
        <li>
          <Link href="/training">先輩との研修</Link>
        </li>
        <li>
          <Link href="/start?edit=1">名前と見た目を変える</Link>
        </li>
      </ul>

      {email !== null && (
        // 次にこの端末を使う人に、姿が残らないようにする
        <form className={styles.account} action={signOut} onSubmit={() => saveProfile(defaultProfile)}>
          <p className={styles.note}>{email} でログイン中</p>
          <button type="submit">ログアウト</button>
        </form>
      )}
    </>
  );
}
