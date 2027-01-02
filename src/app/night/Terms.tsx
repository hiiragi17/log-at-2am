"use client";

import { useState } from "react";
import type { NightPublic } from "@/nights/schema";
import styles from "./night.module.css";

/** 英数字の言葉は、ほかの語の一部 (class の中の ss など) には当てない */
function appears(text: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const edge = (char: string | undefined, assertion: string) => (char && /[a-z0-9]/i.test(char) ? assertion : "");
  return new RegExp(`${edge(word[0], "(?<![a-z0-9_])")}${escaped}${edge(word.at(-1), "(?![a-z0-9_])")}`, "i").test(text);
}

type Props = {
  terms: NightPublic["terms"];
  /** いま画面に出ている文章。ここに出てくる言葉だけを並べる (まだ見ていない所の言葉は出さない) */
  text: string;
  /** 前に閉じた時に並んでいた言葉。渡すと、増えた分に印が付く */
  known?: string[] | null;
  onSeen?: (words: string[]) => void;
};

/** 言葉をタップすると、一言の説明が出る */
export function Terms({ terms = [], text, known = null, onSeen }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  // JSON にした文章の改行 (\n) は、言葉の区切りにする
  const plain = text.replaceAll("\\n", " ");
  const shown = terms.filter((t) => appears(plain, t.word));
  if (shown.length === 0) return null;
  const note = shown.find((t) => t.word === open)?.note;

  const isNew = (word: string) => known !== null && !known.includes(word);
  const added = shown.filter((t) => isNew(t.word)).length;

  // 増えると画面がうるさくなるので、たたんでおく
  return (
    <details
      className={styles.terms}
      onToggle={(e) => {
        if (!e.currentTarget.open) onSeen?.(shown.map((t) => t.word));
      }}
    >
      <summary>
        ことばの説明 ({shown.length}){added > 0 && <b> 新しい言葉 {added}</b>}
      </summary>
      <div>
        {shown.map((t) => (
          <button key={t.word} type="button" aria-expanded={open === t.word} onClick={() => setOpen(open === t.word ? null : t.word)}>
            {t.word}
            {isNew(t.word) && <i aria-label="(新しい)">●</i>}
          </button>
        ))}
      </div>
      {note && <p role="status">{note}</p>}
    </details>
  );
}
