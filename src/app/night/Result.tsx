import Link from "next/link";
import type { Verdict } from "./judge";
import { clock, score, type DutyState } from "./dutyState";
import styles from "./night.module.css";

type Props = {
  clear: Extract<Verdict, { kind: "cleared" }>["clear"];
  state: DutyState;
  onAgain: () => void;
};

export function Result({ clear, state, onAgain }: Props) {
  const { points, rank } = score(state.minutes, clear.par);
  return (
    <main className={styles.night}>
      <h1>復旧！　夜が明けました</h1>
      <p className={styles.rank}>
        {rank} <small>{points}点</small>
      </p>
      <dl className={styles.stats}>
        <dt>直すのにかかった時間</dt>
        <dd>
          {state.minutes}分 ({clock(0)} → {clock(state.minutes)})
        </dd>
        <dt>離れたお客さん</dt>
        <dd>{state.lost}人</dd>
        <dt>間違えた回数</dt>
        <dd>{state.wrong}回</dd>
        <dt>ヒントを使った回数</dt>
        <dd>{state.hints}回</dd>
      </dl>
      <h2>起きていたこと</h2>
      <p className={styles.text}>{clear.story}</p>
      <h2>持ち帰り</h2>
      <p className={styles.text}>{clear.takeaway}</p>
      <h2>手がかりの振り返り</h2>
      <ul className={styles.memo}>
        {clear.review.map((r, i) => (
          <li key={i}>
            {r.section && r.section !== clear.review[i - 1]?.section && <h3>{r.section}</h3>}
            <small>{r.items.some((id) => state.seen.includes(id)) ? "調べた" : "見落とし"}</small>
            <strong>{r.name}</strong>
            <p className={styles.text}>{r.why}</p>
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <Link href="/">トップへ</Link>
        <button type="button" onClick={onAgain}>
          もう一度この夜を遊ぶ
        </button>
      </div>
    </main>
  );
}
