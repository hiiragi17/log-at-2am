"use client";

import Link from "next/link";
import { defaultProfile, saveProfile } from "@/lib/profile";
import { signOut } from "../auth/actions";
import styles from "../start/start.module.css";

/** email が null なのは、ログインが未設定の環境 */
export function Settings({ email }: { email: string | null }) {
  return (
    <>
      <header className={styles.top}>
        <Link href="/mypage" className={styles.icon} aria-label="マイページへ">
          ‹
        </Link>
        <h1>設定</h1>
      </header>
      <ul className={styles.rows}>
        <li>
          <Link href="/start?edit=1">
            <span>名前と見た目を変える</span>
          </Link>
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
