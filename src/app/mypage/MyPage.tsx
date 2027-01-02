"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { defaultProfile, displayName, getProfile, subscribeProfile } from "@/lib/profile";
import { Portrait } from "../start/Portrait";
import styles from "../start/start.module.css";

export type NightCard = { night: number; no: string; title: string; open: boolean; cleared: boolean };

const TABS = [
  ["duty", "当直"],
  ["past", "ふりかえる"],
] as const;

export function MyPage({ nights }: { nights: NightCard[] }) {
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("duty");

  // タブは左右キーで移る。Tab キーで止まるのは、選んでいる1つだけ
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const [next] = TABS[(index + step + TABS.length) % TABS.length]!;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <>
      <header className={styles.top}>
        <Link href="/" className={styles.icon} aria-label="トップへ">
          ‹
        </Link>
        <h1>マイページ</h1>
        <Link href="/settings" className={styles.icon} aria-label="設定">
          ⚙
        </Link>
      </header>
      {/* 絵は低く切り出して、夜の一覧がすぐ見えるようにする */}
      <div className={styles.card}>
        <Portrait profile={profile} />
        <p>
          <b>{displayName(profile)}</b>
          <small>新人当直</small>
        </p>
      </div>

      <div className={styles.tabs} role="tablist">
        {TABS.map(([id, label], i) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls="panel"
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(event) => move(event, i)}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        <ul className={styles.rows}>
          {tab === "duty" ? (
            nights.map((n) => (
              <li key={n.night}>
                {n.open ? (
                  <Link href={n.night === 1 ? "/night" : `/night?n=${n.night}`}>
                    <span>
                      {n.no}「{n.title}」
                    </span>
                    <small>{n.cleared ? "復旧ずみ" : "当直へ"}</small>
                  </Link>
                ) : (
                  // まだ開いていない夜は、題名を出さない
                  <p>
                    <span>{n.no}「？？？」</span>
                    <small>前の夜を直すと開きます</small>
                  </p>
                )}
              </li>
            ))
          ) : (
            <>
              <li>
                <Link href="/prologue">
                  <span>プロローグ「はじめての当直」</span>
                </Link>
              </li>
              <li>
                <Link href="/training">
                  <span>先輩との研修</span>
                </Link>
              </li>
              {nights
                .filter((n) => n.cleared)
                .map((n) => (
                  <li key={n.night}>
                    <Link href={`/replay?n=${n.night}`}>
                      <span>
                        {n.no}「{n.title}」の物語
                      </span>
                    </Link>
                  </li>
                ))}
            </>
          )}
        </ul>
      </div>
    </>
  );
}
