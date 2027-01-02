"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { NightTalk } from "../night/NightTalk";
import type { TalkLine } from "../night/talk";

type Props = { no: string; before: TalkLine[]; after: TalkLine[] };

/** 通知の前の会話と、夜明けの会話を続けて読む */
export function Replay({ no, before, after }: Props) {
  const router = useRouter();
  const [dawn, setDawn] = useState(false);

  return dawn ? (
    <NightTalk key="dawn" title={`${no}　夜明け`} lines={after} doneLabel="マイページへ戻る" onDone={() => router.push("/mypage")} />
  ) : (
    <NightTalk key="before" title={`${no}　通知の前`} lines={before} doneLabel="夜明けへ" onDone={() => setDawn(true)} />
  );
}
