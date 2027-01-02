import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { defaultProfile, saveProfile } from "@/lib/profile";
import { loadPrologue } from "@/story/load";
import { Prologue } from "./Prologue";
import { drawStage, sceneAt } from "./stage";

// 中身は作り物の見本。手元に鍵があっても、DB は読まない
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  // jsdom は canvas を描けない
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const next = () => fireEvent.click(screen.getByRole("button", { name: "つづき" }));

test("名前と顔を出しながら1つずつ進み、最後は研修へ", async () => {
  saveProfile({ ...defaultProfile, name: "$&みほん" });
  const story = await loadPrologue();
  render(<Prologue story={story} />);
  expect(screen.getByText("ここは見本の地の文です。")).toBeTruthy();

  next();
  expect(screen.getByRole("img", { name: "先輩" })).toBeTruthy();
  expect(screen.getByText("$&みほんさん、これは見本のせりふです。")).toBeTruthy();
  next();
  expect(screen.getByRole("img", { name: "$&みほん" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "1行戻る" }));
  expect(screen.getByRole("img", { name: "先輩" })).toBeTruthy();

  for (let i = 1; i < story.lines.length - 1; i++) next();
  expect(screen.queryByRole("button", { name: "つづき" })).toBeNull();
  expect(screen.getByRole("link", { name: "先輩と練習する" }).getAttribute("href")).toBe("/training");
});

test("絵や吹き出しをタップしても進む", async () => {
  render(<Prologue story={await loadPrologue()} />);
  fireEvent.click(screen.getByText("ここは見本の地の文です。"));
  expect(screen.getByText("2 / 6")).toBeTruthy();
});

test("名前がなければ「新人」と呼び、途中で飛ばせる", async () => {
  render(<Prologue story={await loadPrologue()} />);
  next();
  expect(screen.getByText("新人さん、これは見本のせりふです。")).toBeTruthy();
  expect(screen.getByRole("link", { name: "会話を飛ばす" }).getAttribute("href")).toBe("/training");
});

test("Enter か Space でも進み、ボタンの上では二重に進まない", async () => {
  render(<Prologue story={await loadPrologue()} />);
  fireEvent.keyDown(window, { key: "Enter" });
  expect(screen.getByText("2 / 6")).toBeTruthy();
  fireEvent.keyDown(window, { key: " " });
  expect(screen.getByText("3 / 6")).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("button", { name: "つづき" }), { key: "Enter" });
  expect(screen.getByText("3 / 6")).toBeTruthy();
});

test("舞台には出てきた人が並び、出ていくといなくなる", () => {
  const say = { who: "senpai", mood: "calm", text: "見本" } as const;
  const story = {
    title: "見本",
    lines: [{ who: "narration", text: "見本" } as const, say, { who: "narration", text: "見本", scene: "leave" } as const, say],
  };
  expect([0, 1, 2, 3].map((i) => sceneAt(story, i).people)).toEqual([["you"], ["you", "senpai"], ["you"], ["you", "senpai"]]);
});

test("場面ごとに絵が変わる", () => {
  const picture = (event: Parameters<typeof drawStage>[1]["event"]) => {
    const cells: string[] = [];
    drawStage((...cell) => cells.push(cell.join()), { people: [], event }, {}, null, 1);
    return cells.join(";");
  };
  const events = [undefined, "door", "bristle", "erase", "note"] as const;
  expect(new Set(events.map(picture)).size).toBe(events.length);
});

test("名前に置き換え用の記号が入っていても、そのまま出す", async () => {
  saveProfile({ ...defaultProfile, name: "{call}" });
  render(<Prologue story={await loadPrologue()} />);
  next();
  expect(screen.getByText("{call}さん、これは見本のせりふです。")).toBeTruthy();
});

test("ふりかえるから読んだ時は、研修へ進まずマイページへ帰る", async () => {
  const story = await loadPrologue();
  render(<Prologue story={{ ...story, lines: story.lines.slice(0, 1) }} review />);
  expect(screen.getByRole("link", { name: "マイページへ" }).getAttribute("href")).toBe("/mypage");
  expect(screen.queryByRole("link", { name: "先輩と練習する" })).toBeNull();
});
