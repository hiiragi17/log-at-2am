"use client";

import Link from "next/link";
import { useState } from "react";
import type { NightPublic } from "@/nights/schema";
import { clock, isVisible, start, toggleItem } from "./dutyState";
import { ItemBody } from "./ItemBody";
import styles from "./night.module.css";

export function Duty({ night }: { night: NightPublic }) {
  const [state, setState] = useState(start);
  const [tab, setTab] = useState<"look" | "memo">("look");
  const { minutes, seen, open, found } = state;
  const item = (id: string) => night.items.find((i) => i.id === id);
  const added = found.map((id) => item(id)?.name).join("、");

  return (
    <main className={styles.night}>
      <header className={styles.hud}>
        <Link href="/">トップ</Link>
        <div className={styles.clock} aria-label="ゲーム内の時刻">
          {clock(minutes)}
        </div>
        <button type="button" className={styles.ghost} onClick={() => setTab(tab === "look" ? "memo" : "look")}>
          {tab === "look" ? `メモ (${seen.length})` : "調べる"}
        </button>
      </header>

      <h1>
        <small>{night.no}</small> {night.title}
      </h1>

      {tab === "look" ? (
        <>
          <div className={styles.alert}>
            <strong>{night.banner.title}</strong>
            {night.banner.text}
          </div>
          <details>
            <summary>構成</summary>
            <ol className={styles.map}>
              {night.map.map((node, i) => (
                <li key={i}>{node}</li>
              ))}
            </ol>
          </details>

          {night.groups.map((group) => (
            <section key={group.id}>
              <h2>{group.title}</h2>
              {night.items
                .filter((i) => i.group === group.id && isVisible(i, seen))
                .map((i) => (
                  <div key={i.id} className={styles.item}>
                    <button type="button" aria-expanded={open === i.id} onClick={() => setState(toggleItem(night.items, state, i.id))}>
                      <span className={styles.label}>
                        {i.name}
                        <small>{i.desc}</small>
                      </span>
                      <span className={seen.includes(i.id) ? styles.done : styles.cost}>
                        {seen.includes(i.id) ? "確認済み" : `${i.cost}分`}
                      </span>
                    </button>
                    {open === i.id && (
                      <div className={styles.body}>
                        <ItemBody body={i.body} />
                        {added && (
                          <p role="status" className={styles.found}>
                            新しい調べ先が見つかりました: {added}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </section>
          ))}
        </>
      ) : (
        <section>
          <h2>メモ</h2>
          {seen.length === 0 && <p>調べると、ここに書き留められます。</p>}
          <ul className={styles.memo}>
            {seen.map((id) => (
              <li key={id}>
                <small>{item(id)?.name}</small>
                {item(id)?.memo}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
