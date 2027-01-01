"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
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
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls="panel" onClick={() => setTab(id)}>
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
            </>
          )}
        </ul>
      </div>
    </>
  );
}
