"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { music, sfx } from "@/lib/sound";
import type { NightPublic } from "@/nights/schema";
import { askHint, submitAnswer } from "./actions";
import { Diagnose, noPicks, type Picks } from "./Diagnose";
import { advance, called, clock, isDone, isVisible, mergeItems, miss, start, toggleItem, weak } from "./dutyState";
import { cutName, defaultProfile, getProfile, subscribeProfile } from "@/lib/profile";
import { ItemBody } from "./ItemBody";
import { withName } from "./withName";
import { NightScene } from "./NightScene";
import { NightTalk } from "./NightTalk";
import { loadProgress, progressKey, saveProgress, type Progress } from "./progress";
import { Study } from "./Study";
import { Terms, textsOf } from "./Terms";
import type { Verdict } from "./judge";
import styles from "./night.module.css";
import { Result, UnsavedAlert } from "./Result";

type Stage2 = Extract<Verdict, { kind: "fixed" }>["stage2"];
type Clear = Extract<Verdict, { kind: "cleared" }>["clear"];

type Props = {
  no: number;
  night: NightPublic;
  version: string;
  /** 次の夜の番号。まだ無ければ null */
  next?: number | null;
  /** 途中経過の持ち主。ログインが未設定の環境では local */
  owner?: string;
};

const noSubscribe = () => () => {};

/** 開いた調べ先を、下の固定ボタンに隠れない所まで出す (余白は CSS の scroll-margin) */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView?.({ block: "nearest" });

/** 途中経過は端末にしかないので、ブラウザで開いてから読む */
export function Duty({ owner = "local", ...props }: Props) {
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  const key = progressKey(owner, props.no);
  const { version } = props;
  // 同じ夜を別のタブで進めた時は、そちらの途中経過で開き直す (古い画面で上書きしないように)
  const [round, setRound] = useState(0);
  // 記録できていないクリア結果は端末に無いので、その間や送っている途中は開き直さない
  const busy = useRef(false);
  const onBusy = useCallback((value: boolean) => {
    busy.current = value;
  }, []);
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      if (e.key === key && !busy.current && loadProgress(key, version)) setRound((n) => n + 1);
    };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, [key, version]);
  return ready ? <Night key={round} {...props} saveKey={key} onBusy={onBusy} /> : null;
}

type NightProps = Omit<Props, "owner"> & { saveKey: string; onBusy: (value: boolean) => void };

function Night({ no, night, version, next = null, saveKey, onBusy }: NightProps) {
  const [saved] = useState(() => loadProgress(saveKey, version));
  const [state, setState] = useState(saved?.state ?? start);
  /** 夜の前の会話を見終わったか。遊び直す時は、もう出さない */
  const [briefed, setBriefed] = useState(saved?.briefed ?? false);
  /** クリアした後の会話を見終わったか */
  const [debriefed, setDebriefed] = useState(Boolean(saved?.clear));
  const [view, setView] = useState<Progress["view"]>(saved?.view ?? "look");
  const [picks, setPicks] = useState<Picks>(saved?.picks ?? noPicks);
  const [firstStep, setFirstStep] = useState(saved?.firstStep ?? 0);
  const [feedback, setFeedback] = useState(saved?.feedback ?? null);
  const [hint, setHint] = useState(saved?.hint ?? "");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stale, setStale] = useState(false);
  const [second, setSecond] = useState<Stage2 | null>(saved?.second ?? null);
  const [clear, setClear] = useState<Clear | null>(saved?.clear ?? null);
  /** クリアを記録できなかった時の、送り直す答え。サーバーで判定し直して記録する */
  const [unsaved, setUnsaved] = useState<Parameters<typeof submitAnswer>[2] | null>(null);

  /** 遊んでいる予習。閉じている時は null */
  const [study, setStudy] = useState<NightPublic["study"] | null>(saved?.study ?? null);

  /** ことばの説明を最後に閉じた時に、並んでいた言葉。その後に増えた分に印を付ける */
  const [known, setKnown] = useState<string[] | null>(null);

  const { minutes, seen, open, found, memos, lost } = state;
  const stage = second ? 2 : 1;
  // 調べ先の本文の {name} は、会話と同じく遊ぶ人の名前にする
  const profile = useSyncExternalStore(subscribeProfile, getProfile, () => defaultProfile);
  const items = withName(second ? mergeItems(night.items, second.items) : night.items, cutName(profile.name.trim()) || "新人");
  const banner = second?.banner ?? night.banner;
  const now = { ...night, causes: second?.causes ?? night.causes, fixes: second?.fixes ?? night.fixes };
  const games = [...(night.study ?? []), ...(second?.study ?? [])];
  const added = found.map((id) => items.find((i) => i.id === id)?.name).join("、");

  // 夜の前後の会話は物語の曲、予習は静かな曲、調査中は緊迫した曲、結果は夜明けの曲
  const track = clear ? (debriefed ? "dawn" : "story") : !briefed ? "story" : study ? "night" : "tense";
  useEffect(() => music(track), [track]);

  useEffect(() => onBusy(sending || unsaved !== null), [onBusy, sending, unsaved]);

  // クリアを記録できていない間は、結果を残さない (開き直して、答え直せるようにする)
  useEffect(() => {
    if (clear && unsaved) return;
    saveProgress(saveKey, version, { state, briefed, study, view, picks, firstStep, feedback, hint, second, clear });
  }, [saveKey, version, state, briefed, study, view, picks, firstStep, feedback, hint, second, clear, unsaved]);

  // メモに書き留めた時だけ鳴らす (閉じた時や、調べ済みを開き直した時は鳴らさない)。調べ先が増えた時は、違う音にする
  const look = (id: string) => {
    const opened = toggleItem(items, state, id);
    if (opened.memos !== state.memos) sfx(opened.found.length > 0 ? "found" : "get");
    setState(opened);
  };

  // 画面を切り替えたら、先頭から読めるようにする
  const show = (next: Progress["view"]) => {
    setView(next);
    window.scrollTo?.(0, 0);
  };

  const reset = () => {
    setState(start);
    setView("look");
    setPicks(noPicks);
    setFirstStep(0);
    setFeedback(null);
    setHint("");
    setSecond(null);
    setClear(null);
    setDebriefed(false);
    setUnsaved(null);
    setFailed(false);
  };

  // 通信に失敗しても時間は進めず、もう一度押せるようにする
  const send = async (request: () => Promise<void>) => {
    setSending(true);
    setFailed(false);
    try {
      await request();
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const submit = () =>
    send(async () => {
      const old = memos.some((m) => m.id === picks.evidence && m.old);
      const answer: Parameters<typeof submitAnswer>[2] = { stage, ...picks, old };
      const verdict = await submitAnswer(no, version, answer);
      window.scrollTo?.(0, 0);
      if (verdict.kind === "stale") {
        setStale(true);
      } else if (verdict.kind === "miss") {
        sfx("wrong");
        setState(miss);
        setFirstStep(verdict.step === "cause" ? 0 : 1);
        setFeedback({
          title: `${verdict.step === "cause" ? "原因が違うようです" : "原因は合っていそうですが、直し方が違います"} (+5分、お客さん60人離脱)`,
          why: verdict.why,
        });
        setView("diagnose");
      } else if (verdict.kind === "weak") {
        sfx("weak");
        setState(weak);
        setFirstStep(2);
        setFeedback({ title: "裏づけがもう1つ必要です (+3分)", why: verdict.why });
        setView("diagnose");
      } else {
        setPicks(noPicks);
        setFirstStep(0);
        setFeedback(null);
        setHint("");
        sfx(verdict.kind === "fixed" ? "alarm" : "clear");
        if (verdict.kind === "fixed") {
          setSecond(verdict.stage2);
          setState((s) => advance(s, verdict.stage2.items));
          setView("fixed");
        } else {
          setClear(verdict.clear);
          setUnsaved(verdict.saved ? null : answer);
        }
      }
    });

  const resave = () =>
    send(async () => {
      if (!unsaved) return;
      const verdict = await submitAnswer(no, version, unsaved);
      if (verdict.kind === "stale") setStale(true);
      else if (verdict.kind === "cleared" && verdict.saved) setUnsaved(null);
    });

  const call = () =>
    send(async () => {
      const text = await askHint(no, version, { stage, seen: seen.filter((id) => isDone(state, id)) });
      if (text === null) {
        setStale(true);
        window.scrollTo?.(0, 0);
        return;
      }
      setView("look");
      // 同じヒントをもう一度聞いても、時間は進まない
      if (text === hint) return;
      setHint(text);
      sfx("ring");
      setState(called);
      // ヒントが描かれてから、そこまで動かす
      setTimeout(() => document.getElementById("hint")?.scrollIntoView?.({ block: "center" }), 0);
    });

  if (!briefed) {
    return <NightTalk title={`${night.no}　通知の前`} lines={night.talk} doneLabel="現場へ向かう" onDone={() => {
      setBriefed(true);
      setStudy(night.study ?? null);
    }} />;
  }

  // 調査画面にいま出ている文章。この中の言葉だけ、説明を出す (原因の選択肢の言葉は、先に並べるとヒントになるので入れない)
  const visibleText = textsOf([
    banner,
    hint,
    night.map,
    night.groups.map((g) => g.title),
    // 中身は開いている所だけ。更新された所は、調べ直すまで入れない
    items.filter((i) => isVisible(i, seen)).map((i) => [i.name, i.desc, open === i.id && isDone(state, i.id) ? [i.body, i.memo] : null]),
  ]).join("\n");

  if (study) {
    return (
      <Study
        terms={night.terms}
        games={study}
        onDone={() => {
          setStudy(null);
          window.scrollTo?.(0, 0);
        }}
      />
    );
  }

  if (clear) {
    const save = unsaved && { stale, failed, sending, retry: resave };
    if (!debriefed) {
      return (
        <NightTalk
          title={`${night.no}　夜明け`}
          lines={clear.talk}
          doneLabel="結果を見る"
          onDone={() => setDebriefed(true)}
          notice={save && <UnsavedAlert {...save} />}
        />
      );
    }
    const again = () => {
      const note = unsaved ? "今回の復旧はまだ記録できていないので、消えてしまいます。" : "復旧の記録は残ります。";
      if (!window.confirm(`この夜を最初から遊び直しますか？ ${note}`)) return;
      reset();
      window.scrollTo?.(0, 0);
    };
    return <Result terms={night.terms} clear={clear} state={state} unsaved={save} next={next} onAgain={again} />;
  }

  return (
    <main className={styles.night}>
      <header className={styles.hud}>
        <Link href="/mypage">マイページ</Link>
        <div className={styles.clock} aria-label="ゲーム内の時刻">
          {clock(minutes)}
        </div>
        <div className={styles.lost}>
          離脱したお客さん <b>{lost}</b>人
        </div>
      </header>

      <h1>
        <small>{night.no}</small> {night.title}
      </h1>

      {failed && (
        <p role="alert" className={styles.alert}>
          通信に失敗しました。もう一度押してください。
        </p>
      )}

      {stale && (
        <p role="alert" className={styles.alert}>
          夜の内容が更新されました。ページを再読み込みしてください。
        </p>
      )}

      {view === "diagnose" ? (
        <Diagnose
          key={`${stage}-${state.wrong}-${minutes}`}
          night={now}
          terms={night.terms}
          memos={memos}
          picks={picks}
          onPick={(next) => {
            sfx("pick");
            setPicks(next);
          }}
          firstStep={firstStep}
          feedback={feedback}
          sending={sending}
          onSubmit={submit}
          onClose={() => show("look")}
        />
      ) : view === "fixed" && second ? (
        <section>
          <h2>直った……？</h2>
          <p>{second.change.did}</p>
          <p className={styles.symptom}>{second.change.symptom}</p>
          <div className={styles.alert}>
            <strong>{clock(minutes)} サポートから</strong>
            {second.change.message}
          </div>
          <p>症状が変わったのは、一歩進んだ印です。「更新」が付いた場所は中身が変わっています。</p>
          <div className={styles.actions}>
            {second.study && (
              <button type="button" className={styles.ghost} onClick={() => setStudy(second.study)}>
                先輩ともう少し予習する
              </button>
            )}
            <button type="button" onClick={() => show("look")}>
              調査を続ける
            </button>
          </div>
        </section>
      ) : view === "look" ? (
        <>
          <NightScene found={stage === 2 || state.seen.length > 0} wrong={state.wrong} />
          <div className={styles.alert}>
            <strong>{banner.title}</strong>
            {banner.text}
          </div>
          {hint && (
            <p id="hint" role="status" className={styles.hint}>
              先輩「{hint}」
            </p>
          )}
          {games.length > 0 && (
            <p>
              <button type="button" className={styles.ghost} onClick={() => setStudy(games)}>
                予習を開く (時間はかからない)
              </button>
            </p>
          )}
          {memos.length === 0 && (
            <p className={styles.guide}>気になる場所を押して調べます (押すとゲームの時刻が進みます)。原因が分かったら、下の「原因を特定する」へ。じっくり調べても点は下がりません。</p>
          )}
          <Terms terms={night.terms} text={visibleText} known={known} onSeen={setKnown} />
          <details>
            <summary>構成</summary>
            <ol className={styles.map}>
              {night.map.map((node, i) => (
                <li key={i}>{node}</li>
              ))}
            </ol>
          </details>

          {night.groups.map((group) => {
            const shown = items.filter((i) => i.group === group.id && isVisible(i, seen));
            return (
              <section key={group.id}>
                <h2>{group.title}</h2>
                {shown.length === 0 && <p className={styles.empty}>調べ先は、手がかりを調べると増えることがあります。</p>}
                {shown.map((i) => (
                  <div key={i.id} className={styles.item} ref={open === i.id ? reveal : undefined}>
                    <button type="button" aria-expanded={open === i.id} onClick={() => look(i.id)}>
                      <span className={styles.label}>
                        {i.name}
                        <small>{i.desc}</small>
                      </span>
                      <span className={isDone(state, i.id) ? styles.done : styles.cost}>
                        {isDone(state, i.id) ? "確認済み" : `${state.stale.includes(i.id) ? "更新 " : ""}${i.cost}分`}
                      </span>
                    </button>
                    {open === i.id && (
                      <div className={styles.body}>
                        <ItemBody body={i.body} />
                        <p className={styles.summary}>分かったこと: {i.memo}</p>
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
            );
          })}
        </>
      ) : (
        <section>
          <h2>メモ</h2>
          {memos.length === 0 && <p>調べると、ここに書き留められます。</p>}
          <ul className={styles.memo}>
            {memos.map((m) => (
              <li key={m.id}>
                <small>
                  {m.name}
                  {m.old && " (直す前の記録)"}
                </small>
                {m.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {view === "look" && (state.seen.length > 0 || state.hints > 0) && (
        <p>
          <button
            type="button"
            className={styles.ghost}
            // 返事を待つ間にやり直すと、古い返事がやり直した後に入る
            disabled={sending}
            onClick={() => {
              if (!window.confirm("ここまでの調査を消して、この夜を最初からやり直しますか？")) return;
              reset();
              window.scrollTo?.(0, 0);
            }}
          >
            この夜を最初からやり直す
          </button>
        </p>
      )}

      {(view === "look" || view === "memo") && (
        <footer className={styles.bar}>
          <button type="button" className={styles.ghost} onClick={() => show(view === "look" ? "memo" : "look")}>
            {view === "look" ? `メモ (${memos.length})` : "調べる"}
          </button>
          <button type="button" className={styles.ghost} disabled={sending} onClick={call}>
            ヒント (3分)
          </button>
          {/* ヒントの返事は調査画面に切り替えるので、待つ間は診断に移らせない */}
          <button
            type="button"
            // 手がかりが少ないうちは、目立たせない
            className={memos.length < 3 ? styles.ghost : undefined}
            disabled={sending}
            onClick={() => {
              setFeedback(null);
              show("diagnose");
            }}
          >
            原因を特定する
          </button>
        </footer>
      )}
    </main>
  );
}
