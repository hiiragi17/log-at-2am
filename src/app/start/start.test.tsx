import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { defaultProfile, parseProfile } from "@/lib/profile";
import { Setup } from "./Setup";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const pressed = (name: string) => screen.getByRole("button", { name }).getAttribute("aria-pressed");
const nameInput = () => screen.getByRole("textbox", { name: "名前" }) as HTMLInputElement;

test("名前と見た目は、開き直しても残る", () => {
  render(<Setup />);
  fireEvent.change(nameInput(), { target: { value: "みほん" } });
  press("ボブ");
  press("服の色 2");
  cleanup();

  render(<Setup />);
  expect(nameInput().value).toBe("みほん");
  expect(screen.getByText("みほん")).toBeTruthy();
  expect(pressed("ボブ")).toBe("true");
  expect(pressed("服の色 2")).toBe("true");
});

test("名前が空なら「あなた」と呼び、始める先は当直の画面", () => {
  render(<Setup />);
  expect(screen.getByText("あなた")).toBeTruthy();
  expect(screen.getByRole("link", { name: "この姿で始める" }).getAttribute("href")).toBe("/night");
});

test("保存できない端末でも選べる", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("quota");
  });
  render(<Setup />);
  press("長め");
  expect(pressed("長め")).toBe("true");
});

test("壊れた保存値や知らない色は、はじめの姿にする", () => {
  expect(parseProfile("{")).toEqual(defaultProfile);
  expect(parseProfile("null")).toEqual(defaultProfile);
  expect(parseProfile(JSON.stringify({ name: 1, style: "x", hair: "red" }))).toEqual(defaultProfile);
});
