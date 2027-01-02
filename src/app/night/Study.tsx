"use client";

import { useState } from "react";
import { sfx } from "@/lib/sound";
import type { Game, NightPublic } from "@/nights/schema";
import night from "./night.module.css";
import { QueuePicture } from "./QueuePicture";
import styles from "./study.module.css";
import { Terms } from "./Terms";
import { LinesPicture, MultiplyPicture } from "./StudyPictures";

type Of<T extends Game["type"]> = Extract<Game, { type: T }>;
type Play<T extends Game["type"]> = { game: Of<T>; onClear: () => void; terms?: NightPublic["terms"] };

/** 言葉の説明は、画面に出した文章の分だけ。まだ出していない問いや解説は入れない */
const words = (...shown: string[]) => shown.join("\n");

/** 窓口の数を決めて、店を開けてみる */
function WindowGame({ game, onClear, terms }: Play<"window">) {
  const [windows, setWindows] = useState(1);
  const [opened, setOpened] = useState(false);
  const waits = Array.from({ length: game.staff }, (_, i) => Math.floor(i / windows) * game.use);
  const errors = waits.filter((w) => w > game.wait).length;
  // 正解したら、表示が食い違わないように操作を止める
  const solved = opened && errors === 0;
  const change = (n: number) => {
    setWindows(n);
    setOpened(false);
  };

  const rule = `店員${game.staff}人が同時に働きます。窓口を1回使うのに${game.use}秒。${game.wait}秒を超えて待つとエラーです。`;
  const result = opened && errors > 0 ? `${errors}人がエラーになりました。窓口の数を変えてみましょう。` : "";

  return (
    <>
      <p>{rule}</p>
      <Terms terms={terms} text={words(game.title, game.say, rule, "窓口の数", "店を開ける", result)} />
      <div className={styles.stepper}>
        <span>窓口の数</span>
        <button type="button" aria-label="窓口を減らす" disabled={solved || windows <= 1} onClick={() => change(windows - 1)}>
          −
        </button>
        <b>{windows}</b>
        <button type="button" aria-label="窓口を増やす" disabled={solved || windows >= game.max} onClick={() => change(windows + 1)}>
          ＋
        </button>
      </div>
      <QueuePicture staff={game.staff} windows={windows} max={game.max} use={game.use} wait={game.wait} opened={opened} />
      <button
        type="button"
        disabled={solved}
        onClick={() => {
          setOpened(true);
          if (errors === 0) onClear();
          else sfx("miss");
        }}
      >
        店を開ける
      </button>
      {result && <p role="status">{result}</p>}
    </>
  );
}

/** 原因を言っている行をタップする */
function LinesGame({ game, onClear, terms }: Play<"lines">) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const round = game.rounds[index]!;
  const right = picked === round.answer;
  const last = index === game.rounds.length - 1;

  return (
    <>
      <p>
        原因を言っている行をタップしてください。({index + 1} / {game.rounds.length})
      </p>
      <Terms terms={terms} text={words(game.title, game.say, "原因を言っている行をタップしてください。", ...round.lines, picked === null ? "" : right ? round.why : round.miss)} />
      <LinesPicture
        lengths={round.lines.map((line) => line.length)}
        picked={picked}
        right={right}
        round={index}
        rounds={game.rounds.length}
      />
      <div className={styles.log}>
        {round.lines.map((line, i) => (
          <button
            key={`${index}-${i}`}
            type="button"
            className={picked === i ? (right ? styles.good : styles.bad) : undefined}
            disabled={right}
            onClick={() => {
              setPicked(i);
              // 最後の問題の正解は、onClear が鳴らす
              if (i !== round.answer) sfx("miss");
              else if (last) onClear();
              else sfx("right");
            }}
          >
            {line}
          </button>
        ))}
      </div>
      {picked !== null && <p role="status">{right ? round.why : round.miss}</p>}
      {right && !last && (
        <button
          type="button"
          onClick={() => {
            setIndex(index + 1);
            setPicked(null);
          }}
        >
          次のログ
        </button>
      )}
    </>
  );
}

/** 掛け算の合計を、上限に収める */
function MultiplyGame({ game, onClear, terms }: Play<"multiply">) {
  const [values, setValues] = useState(game.factors.map((f) => f.start));
  const [checked, setChecked] = useState(false);
  const total = values.reduce((n, v) => n * v, 1);
  const solved = checked && total <= game.limit;
  const change = (i: number, v: number) => {
    setValues(values.map((old, j) => (j === i ? v : old)));
    setChecked(false);
  };

  const rule = `合計を上限の${game.limit}以下にしてください。`;
  const result = checked && total > game.limit ? `上限の${game.limit}を超えています。` : "";

  return (
    <>
      <p>{rule}</p>
      <Terms terms={terms} text={words(game.title, game.say, rule, ...game.factors.map((f) => f.label), result)} />
      {game.factors.map((f, i) => (
        <div key={f.label} className={styles.stepper}>
          <span>{f.label}</span>
          {f.min < f.max && (
            <button type="button" aria-label={`${f.label}を減らす`} disabled={solved || values[i]! <= f.min} onClick={() => change(i, values[i]! - 1)}>
              −
            </button>
          )}
          <b>{values[i]}</b>
          {f.min < f.max && (
            <button type="button" aria-label={`${f.label}を増やす`} disabled={solved || values[i]! >= f.max} onClick={() => change(i, values[i]! + 1)}>
              ＋
            </button>
          )}
        </div>
      ))}
      <MultiplyPicture name={game.factors[0]!.label} values={values} limit={game.limit} checked={checked} />
      <p className={styles.formula}>
        {values.join(" × ")} = {checked ? total : "？"}
      </p>
      <button
        type="button"
        disabled={solved}
        onClick={() => {
          setChecked(true);
          if (total <= game.limit) onClear();
          else sfx("miss");
        }}
      >
        確かめる
      </button>
      {result && <p role="status">{result}</p>}
    </>
  );
}

function Play({ game, onClear, terms }: { game: Game; onClear: () => void; terms?: NightPublic["terms"] }) {
  if (game.type === "window") return <WindowGame game={game} onClear={onClear} terms={terms} />;
  if (game.type === "lines") return <LinesGame game={game} onClear={onClear} terms={terms} />;
  return <MultiplyGame game={game} onClear={onClear} terms={terms} />;
}

/** 先輩との予習。時間は進まず、いつでも飛ばせる */
type Props = { games: Game[]; onDone: () => void; terms?: NightPublic["terms"] };

export function Study({ games, onDone, terms }: Props) {
  const [index, setIndex] = useState(0);
  const [cleared, setCleared] = useState(false);
  const game = games[index]!;
  const last = index === games.length - 1;

  return (
    <main className={night.night}>
      <h1>
        <small>
          予習 {index + 1} / {games.length}
        </small>{" "}
        {game.title}
      </h1>
      <p className={styles.say}>先輩「{game.say}」</p>
      <Play
        key={index}
        game={game}
        terms={terms}
        onClear={() => {
          sfx("right");
          setCleared(true);
        }}
      />
      {cleared && (
        <div role="status" className={styles.learned}>
          <strong>できた！</strong>
          <p>{game.learned}</p>
          <Terms terms={terms} text={game.learned} />
          <button
            type="button"
            onClick={() => {
              if (last) return onDone();
              setIndex(index + 1);
              setCleared(false);
              window.scrollTo?.(0, 0);
            }}
          >
            {last ? "予習を終える" : "次の予習へ"}
          </button>
        </div>
      )}
      {!(cleared && last) && (
        <p className={styles.skip}>
          <button type="button" onClick={onDone}>
            予習を飛ばす
          </button>
        </p>
      )}
    </main>
  );
}
