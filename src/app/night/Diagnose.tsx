import { useState } from "react";
import type { NightPublic } from "@/nights/schema";
import type { Memo } from "./dutyState";
import styles from "./night.module.css";
import { Terms } from "./Terms";

export type Picks = { cause: string; fix: string; evidence: string };
export const noPicks: Picks = { cause: "", fix: "", evidence: "" };

const QUESTIONS = [
  ["cause", "原因は？"],
  ["fix", "どう直す？"],
  ["evidence", "決め手の手がかりは？"],
] as const;

type Props = {
  night: NightPublic;
  memos: Memo[];
  picks: Picks;
  onPick: (picks: Picks) => void;
  /** 外した時に戻る問い */
  firstStep: number;
  feedback: { title: string; why: string } | null;
  sending: boolean;
  onSubmit: () => void;
  onClose: () => void;
  terms?: NightPublic["terms"];
};

export function Diagnose({ night, terms, memos, picks, onPick, firstStep, feedback, sending, onSubmit, onClose }: Props) {
  const [step, setStep] = useState(firstStep);
  const [key, title] = QUESTIONS[step]!;
  const move = (next: number) => {
    setStep(next);
    window.scrollTo?.(0, 0);
  };
  const choices = {
    cause: night.causes,
    fix: night.fixes,
    evidence: memos.map((m) => ({ id: m.id, label: m.old ? `${m.text} (直す前)` : m.text })),
  }[key];

  return (
    <section>
      <button type="button" className={styles.ghost} onClick={onClose}>
        ← 調査に戻る
      </button>
      {feedback && (
        <div role="alert" className={styles.alert}>
          <strong>{feedback.title}</strong>
          {feedback.why}
        </div>
      )}
      <p className={styles.steps}>{step + 1} / 3</p>
      <fieldset className={styles.choices}>
        <legend>{title}</legend>
        {choices.length === 0 && <p>手がかりがまだありません。先にどこかを調べてください。</p>}
        {choices.map((c) => (
          <label key={c.id}>
            <input type="radio" name={key} checked={picks[key] === c.id} onChange={() => onPick({ ...picks, [key]: c.id })} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      {/* いま並んでいる選択肢の言葉だけ。次の問いの分は、先に出さない */}
      <Terms key={step} terms={terms} text={[feedback?.title, feedback?.why, ...choices.map((c) => c.label)].join("\n")} />
      {choices.length > 0 && !picks[key] && <p className={styles.empty}>1つ選ぶと、次へ進めます。</p>}
      <div className={styles.actions}>
        {step > 0 && (
          <button type="button" className={styles.ghost} onClick={() => move(step - 1)}>
            戻る
          </button>
        )}
        <button type="button" disabled={!picks[key] || sending} onClick={step === 2 ? onSubmit : () => move(step + 1)}>
          {step === 2 ? "反映する" : "次へ"}
        </button>
      </div>
      {step === 2 && <p>原因か直し方を外すと、5分進んでお客さんが60人離れます。手がかりが弱いだけなら3分進むだけです。</p>}
    </section>
  );
}
