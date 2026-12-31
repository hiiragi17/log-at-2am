"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { defaultProfile, displayName, getProfile, saveProfile, subscribeProfile } from "@/lib/profile";
import { signOut } from "../auth/actions";
import { Portrait } from "../start/Portrait";
import styles from "../start/start.module.css";

/** email が null なのは、ログインが未設定の環境 */
export function MyPage({ cleared, email }: { cleared: boolean; email: string | null }) {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);

  return (
    <>
      <p>
        <Link href="/">← トップへ</Link>
      </p>
      <h1>マイページ</h1>
      <div className={styles.preview}>
        <Portrait profile={profile} />
        <p>
          <b>{displayName(profile)}</b>
          <small>新人当直</small>
        </p>
      </div>

      <h2>当直</h2>
      <p>第1夜: {cleared ? "復旧ずみ" : "まだ"}</p>
      <Link href="/night" className={styles.go}>
        {cleared ? "第1夜をもう一度" : "第1夜の当直へ"}
      </Link>

      <h2>ふりかえる</h2>
      <ul className={styles.links}>
        <li>
          <Link href="/prologue">プロローグ「はじめての当直」</Link>
        </li>
        <li>
          <Link href="/training">先輩との研修</Link>
        </li>
      </ul>

      <h2>設定</h2>
      <ul className={styles.links}>
        <li>
          <Link href="/start?edit=1">名前と見た目を変える</Link>
        </li>
      </ul>

      {email !== null && (
        // 次にこの端末を使う人に、姿が残らないようにする
        <form action={signOut} onSubmit={() => saveProfile(defaultProfile)}>
          <p className={styles.note}>{email} でログイン中</p>
          <button type="submit">ログアウト</button>
        </form>
      )}
    </>
  );
}
