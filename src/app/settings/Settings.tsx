"use client";

import Link from "next/link";
import { defaultProfile, saveProfile } from "@/lib/profile";
import { useSound } from "@/lib/SoundToggle";
import { setSound, sfx, type Volume } from "@/lib/sound";
import { signOut } from "../auth/actions";
import styles from "../start/start.module.css";

const LEVELS: [Volume, string][] = [
  [0, "オフ"],
  [1, "小"],
  [2, "ふつう"],
];

function Volumes({ label, value, onPick }: { label: string; value: Volume; onPick: (v: Volume) => void }) {
  return (
    <div className={styles.volume} role="group" aria-label={label}>
      <span>{label}</span>
      {LEVELS.map(([v, name]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/** email が null なのは、ログインが未設定の環境 */
export function Settings({ email }: { email: string | null }) {
  const sound = useSound();
  return (
    <>
      <header className={styles.top}>
        <Link href="/mypage" className={styles.icon} aria-label="マイページへ">
          ‹
        </Link>
        <h1>設定</h1>
      </header>
      <h2>当直の姿</h2>
      <ul className={styles.rows}>
        <li>
          <Link href="/start?edit=1">
            <span>名前と見た目を変える</span>
          </Link>
        </li>
      </ul>

      <h2>音の大きさ</h2>
      <Volumes label="音楽" value={sound.music} onPick={(music) => setSound({ music })} />
      <Volumes
        label="効果音"
        value={sound.sfx}
        onPick={(level) => {
          setSound({ sfx: level });
          sfx("right");
        }}
      />
      {!sound.on && <p>音はオフになっています。下の「♪ 音」で鳴らせます。</p>}

      {email !== null && (
        <>
          <h2>アカウント</h2>
          <div className={styles.account}>
            <small>Google アカウント</small>
            <p>{email}</p>
          </div>
          {/* 次にこの端末を使う人に、姿が残らないようにする */}
          <form action={signOut} onSubmit={() => saveProfile(defaultProfile)}>
            <button type="submit" className={styles.logout}>
              ログアウト
            </button>
          </form>
        </>
      )}
    </>
  );
}
