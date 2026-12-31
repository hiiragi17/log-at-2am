/*
 * プロローグの舞台。サーバー室に、出てきた人が並ぶ。
 * どこに何を描くかだけを決める。t は開いてからの秒数。
 */
import type { Line, Story } from "@/story/schema";
import { CX, person, room, sittingCat, TOP, type Look, type Rect } from "../start/draw";
import { catSleepy, catSurprise } from "../title/sprites";

export const WIDTH = 176;
export const HEIGHT = 80;

export type Actor = "you" | "senpai" | "tanaka" | "support";

/** 立つ位置 (中心の横の座標) */
const PLACE: Record<Actor, number> = { senpai: 58, you: 118, tanaka: 24, support: 152 };

export type Scene = { people: Actor[]; event: Line["scene"] };

/** index 番目の行の時に、舞台にいる人と、起きていること */
export function sceneAt(story: Story, index: number): Scene {
  const people = new Set<Actor>(["you"]);
  story.lines.slice(0, index + 1).forEach((line) => {
    if (line.who === "senpai" || line.who === "tanaka" || line.who === "support") people.add(line.who);
    if (line.scene === "leave") people.delete("senpai");
    if (line.scene === "return") people.add("senpai");
  });
  return { people: [...people], event: story.lines[index]?.scene };
}

export function drawStage(rect: Rect, scene: Scene, looks: Partial<Record<Actor, Look>>, speaker: Actor | "log" | null, t: number) {
  const offset = (dx: number, dy = 0): Rect => (x, y, w, h, color) => rect(x + dx, y + dy, w, h, color);
  const margin = (WIDTH - 128) / 2;

  rect(0, 0, WIDTH, 62, "#1a2447");
  rect(0, 62, WIDTH, 18, "#28345e");
  rect(0, 62, WIDTH, 1, "#4a5c8e");
  room(offset(margin), t);

  /* 開いた扉と、差し込む明かり */
  if (scene.event === "door" || scene.event === "leave" || scene.event === "return") {
    rect(146, 14, 28, 48, "#56678f");
    rect(148, 16, 24, 46, "#f3dc9a");
    rect(140, 63, 32, 6, "#8a8460");
  }

  /* 記録の画面。1行が消える */
  if (scene.event === "erase") {
    rect(62, 1, 52, 22, "#56678f");
    rect(64, 3, 48, 18, "#05070f");
    rect(68, 6, 36, 2, "#6fd8b6");
    const left = Math.max(0, 40 - Math.floor(t * 30) % 60);
    rect(68, 12, left, 2, "#ff7a72");
    rect(68 + left, 11, 2, 4, "#e9edf8");
    rect(68, 17, 24, 2, "#6fd8b6");
  }

  scene.people.forEach((actor) => {
    const look = looks[actor];
    if (!look) return;
    // 話している人は、少し跳ねる
    const hop = actor === speaker && Math.floor(t * 4) % 2 ? -2 : 0;
    person(offset(PLACE[actor] - CX, TOP - 25 + hop), look, 0);
  });

  /* 猫は、まん中の機械の上にいる */
  rect(74, 42, 28, 26, "#56678f");
  rect(75, 43, 26, 24, "#222f55");
  [48, 54, 60].forEach((y, i) => {
    rect(78, y, 20, 3, "#17213c");
    rect(94, y, 2, 2, (Math.floor(t * 3) + i) % 4 ? "#6fd8b6" : "#2f6b5c");
  });

  const angry = scene.event === "bristle";
  const x = 81;
  const y = 24;
  if (angry) {
    /* 背中を丸めて、しっぽを太く立てる */
    rect(x + 1, y + 7, 14, 8, "#fff6e8");
    rect(x + 11, y + 7, 4, 4, "#4b4650");
    rect(x - 4, y - 1, 4, 14, "#f2ae5f");
    [0, 3, 6, 9].forEach((dy) => rect(x - 6, y + dy, 2, 1, "#f2ae5f"));
    [-1, 3, 7, 11, 15].forEach((dx) => rect(x + dx, y - 4 - (Math.floor(t * 8) % 2), 1, 3, "#f2ae5f"));
  }
  sittingCat(rect, x, y, t, angry ? catSurprise : catSleepy);

  /* くわえてきた紙切れ */
  if (scene.event === "note") {
    rect(x + 3, y + 10, 9, 8, "#f4e9c1");
    [0, 1, 2].forEach((i) => rect(x + 4, y + 12 + i * 2, 7, 1, "#8a6a3a"));
  }
}

