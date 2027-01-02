import Link from "next/link";
import type { Verdict } from "./judge";
import { clock, score, type DutyState } from "./dutyState";
import { NightScene } from "./NightScene";
import styles from "./night.module.css";
import { Terms } from "./Terms";
import type { NightPublic } from "@/nights/schema";

/** 記録できていない時だけ */
export type Unsaved = { stale: boolean; failed: boolean; sending: boolean; retry: () => void };

/** クリアを記録できなかった知らせ。夜明けの会話と結果の両方で出す */
export function UnsavedAlert({ stale, failed, sending, retry }: Unsaved) {
  return (
    <div role="alert" className={styles.alert}>
      {stale ? (
        "クリアを記録できませんでした。夜の内容が更新されたので、もう一度遊ぶと記録できます。"
      ) : (
        <>
          <p>クリアを記録できませんでした。{failed && "通信に失敗しました。"}</p>
          <button type="button" disabled={sending} onClick={retry}>
            もう一度記録する
          </button>
        </>
      )}
    </div>
  );
}

type Props = {
  clear: Extract<Verdict, { kind: "cleared" }>["clear"];
  state: DutyState;
  unsaved: Unsaved | null;
  onAgain: () => void;
  next?: number | null;
  terms?: NightPublic["terms"];
};

export function Result({ clear, state, unsaved, onAgain, next = null, terms }: Props) {
  const { points, rank } = score(state.minutes, clear.par);
  const missed = clear.review.filter((r) => !r.items.some((id) => state.seen.includes(id))).length;
  return (
    <main className={styles.night}>
      <NightScene dawn found wrong={0} />
      <h1>復旧！　夜が明けました</h1>
      {unsaved && <UnsavedAlert {...unsaved} />}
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
        <dt>裏づけが足りなかった回数</dt>
        <dd>{state.weak ?? 0}回</dd>
        <dt>ヒントを使った回数</dt>
        <dd>{state.hints}回</dd>
      </dl>
      <p className={styles.empty}>
        点数は時間で決まります。目安の{clear.par}分を1分こえるごとに −2点。間違いは +5分、裏づけ不足とヒントは +3分です。
      </p>
      {/* 記録できていないと次の夜は開かないので、その間は出さない */}
      {next !== null && !unsaved && (
        <Link href={`/night?n=${next}`} className={styles.next}>
          次の夜へ
        </Link>
      )}
      <h2>起きていたこと</h2>
      <p className={styles.text}>{clear.story}</p>
      <h2>持ち帰り</h2>
      <p className={styles.text}>{clear.takeaway}</p>
      <h2>引き継ぎノートに増えた一行</h2>
      <p className={styles.text}>{clear.line}</p>
      <Terms terms={terms} text={[clear.story, clear.takeaway, clear.line].join("\n")} />
      <details className={styles.review}>
        <summary>手がかりの振り返り{missed > 0 && ` (見落とし ${missed}件)`}</summary>
        {/* 振り返りにだけある言葉は、開くまで出さない */}
        <Terms terms={terms} text={clear.review.flatMap((r) => [r.section, r.name, r.why]).join("\n")} />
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
      </details>
      <div className={styles.actions}>
        <Link href="/mypage">マイページへ</Link>
        <button type="button" className={next !== null && !unsaved ? styles.ghost : undefined} onClick={onAgain}>
          もう一度この夜を遊ぶ
        </button>
      </div>
    </main>
  );
}
