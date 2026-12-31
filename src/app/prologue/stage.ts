/*
 * プロローグの舞台。サーバー室に、出てきた人が並ぶ。
 * どこに何を描くかだけを決める。t は開いてからの秒数。
 */
import type { Line, Story } from "@/story/schema";
import { CX, person, room, TOP, type Look, type Rect } from "../start/draw";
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
    rect(62, 6, 52, 24, "#56678f");
    rect(64, 8, 48, 20, "#05070f");
    rect(68, 12, 36, 2, "#6fd8b6");
    const left = Math.max(0, 40 - Math.floor(t * 30) % 60);
    rect(68, 18, left, 2, "#ff7a72");
    rect(68 + left, 17, 2, 4, "#e9edf8");
    rect(68, 24, 24, 2, "#6fd8b6");
  }

  scene.people.forEach((actor) => {
    const look = looks[actor];
    if (!look) return;
    // 話している人は、少し跳ねる
    const hop = actor === speaker && Math.floor(t * 4) % 2 ? -2 : 0;
    person(offset(PLACE[actor] - CX, TOP - 25 + hop), look, 0);
  });

  /* 猫は自分の足元。驚いた時は大きく描いて、毛を逆立てる */
  const angry = scene.event === "bristle";
  const sprite = angry ? catSurprise : catSleepy;
  const size = angry ? 2 : 1;
  const x = angry ? 74 : 92;
  const y = angry ? 52 : 62;
  sprite.map.forEach((row, dy) =>
    [...row].forEach((key, dx) => {
      if (key !== ".") rect(x + dx * size, y + dy * size, size, size, sprite.colors[key]!);
    }),
  );
  if (angry) [0, 5, 10, 15, 20, 25].forEach((dx) => rect(x + dx + 1, y - 3 - (Math.floor(t * 8) % 2), 1, 3, "#f2ae5f"));

  /* くわえてきた紙切れ */
  if (scene.event === "note") {
    rect(x + 14, y + 6, 12, 9, "#f4e9c1");
    [0, 1, 2].forEach((i) => rect(x + 16, y + 8 + i * 2, 8, 1, "#8a6a3a"));
  }
}

