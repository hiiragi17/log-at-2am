import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { defaultProfile, saveProfile } from "@/lib/profile";
import { loadPrologue } from "@/story/load";
import { Prologue } from "./Prologue";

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

test("名前と顔を出しながら1つずつ進み、最後は当直へ", async () => {
  saveProfile({ ...defaultProfile, name: "$&みほん" });
  const story = await loadPrologue();
  render(<Prologue story={story} />);
  expect(screen.getByText("ここは見本の地の文です。")).toBeTruthy();

  next();
  expect(screen.getByRole("img", { name: "先輩" })).toBeTruthy();
  expect(screen.getByText("$&みほんさん、これは見本のせりふです。")).toBeTruthy();
  next();
  expect(screen.getByRole("img", { name: "$&みほん" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "戻る" }));
  expect(screen.getByRole("img", { name: "先輩" })).toBeTruthy();

  for (let i = 1; i < story.lines.length - 1; i++) next();
  expect(screen.queryByRole("button", { name: "つづき" })).toBeNull();
  expect(screen.getByRole("link", { name: "当直をはじめる" }).getAttribute("href")).toBe("/night");
});

test("名前がなければ「新人」と呼び、途中で飛ばせる", async () => {
  render(<Prologue story={await loadPrologue()} />);
  next();
  expect(screen.getByText("新人さん、これは見本のせりふです。")).toBeTruthy();
  expect(screen.getByRole("link", { name: "会話を飛ばす" }).getAttribute("href")).toBe("/night");
});
