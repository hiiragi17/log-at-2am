import type { NightPublic } from "@/nights/schema";
import type { Line, Story } from "@/story/schema";

/*
 * 夜の前後の会話を、プロローグと同じ画面で見せる形にする。
 * 夜のデータは、話し手を名前で書く。"" は地の文、"page" は紙切れ、"record" は画面の記録。
 */

export type TalkLine = NightPublic["talk"][number];

const WHO = { あなた: "you", 先輩: "senpai", 田中: "tanaka", サポート: "support", ログ: "log" } as const;
const MOOD = { normal: "calm", happy: "smile", sleepy: "sleepy", surprise: "surprise", panic: "surprise", sad: "sad" } as const;

function toLine({ who, text, mood, scene }: TalkLine): Line {
  // 紙切れの場面では、猫がくわえて持っている
  if (who === "page") return { who: "paper", text, scene: "note" };
  if (who === "record") return { who: "record", text, scene };
  if (who === "") return { who: "narration", text, scene };
  if (Object.hasOwn(WHO, who)) return { who: WHO[who as keyof typeof WHO], mood: MOOD[mood ?? "normal"], text, scene };
  // 知らない名前は、地の文にして名前を残す
  return { who: "narration", text: `${who}「${text}」`, scene };
}

export const toStory = (title: string, lines: TalkLine[]): Story => ({ title, lines: lines.map(toLine) });
