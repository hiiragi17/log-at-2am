import { expect, test } from "vitest";
import { toStory } from "./talk";

test("話し手の名前と表情を、会話の画面の形にする", () => {
  const { lines } = toStory("見本", [
    { who: "先輩", text: "a", mood: "sleepy" },
    { who: "あなた", text: "b" },
    { who: "ログ", text: "c", mood: "panic" },
    { who: "", text: "d" },
    { who: "page", text: "e" },
    { who: "record", text: "r" },
    { who: "知らない人", text: "f" },
    { who: "toString", text: "g" },
  ]);
  expect(lines).toEqual([
    { who: "senpai", mood: "sleepy", text: "a" },
    { who: "you", mood: "calm", text: "b" },
    { who: "log", mood: "surprise", text: "c" },
    { who: "narration", text: "d" },
    { who: "paper", text: "e", scene: "note" },
    { who: "record", text: "r" },
    { who: "narration", text: "知らない人「f」" },
    { who: "narration", text: "toString「g」" },
  ]);
});

test("せりふの行でも、先輩を絵から出せる", () => {
  const { lines } = toStory("見本", [{ who: "あなた", text: "a", scene: "leave" }]);
  expect(lines[0]).toMatchObject({ who: "you", scene: "leave" });
});

test("記録の行と、知らない名前の行でも、絵の指定を残す", () => {
  const { lines } = toStory("見本", [
    { who: "record", text: "a", scene: "return" },
    { who: "知らない人", text: "b", scene: "leave" },
  ]);
  expect(lines.map((l) => l.scene)).toEqual(["return", "leave"]);
});
