import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { claimProfile, defaultProfile, getProfile, parseProfile, saveProfile } from "@/lib/profile";
import { draw } from "./draw";
import { Setup } from "./Setup";

const router = vi.hoisted(() => ({ push: vi.fn() }));
const saveMyProfile = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("./actions", () => ({ saveMyProfile }));

// jsdom は canvas を描けない
beforeEach(() => void vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null));
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
  router.push.mockReset();
  saveMyProfile.mockReset();
});

const button = (name: string, group?: string) =>
  group ? within(screen.getByRole("group", { name: group })).getByRole("button", { name }) : screen.getByRole("button", { name });
const press = (name: string, group?: string) => fireEvent.click(button(name, group));
const pressed = (name: string, group?: string) => button(name, group).getAttribute("aria-pressed");
const nameInput = () => screen.getByRole("textbox", { name: "名前" }) as HTMLInputElement;

test("名前と見た目は、開き直しても残る", () => {
  render(<Setup />);
  fireEvent.change(nameInput(), { target: { value: "みほん" } });
  press("ボブ");
  press("服の色 2");
  press("丸", "眼鏡");
  press("パーカー", "服");
  cleanup();

  render(<Setup />);
  expect(nameInput().value).toBe("みほん");
  expect(screen.getByText("みほん")).toBeTruthy();
  expect(pressed("ボブ")).toBe("true");
  expect(pressed("服の色 2")).toBe("true");
  expect(pressed("丸", "眼鏡")).toBe("true");
  expect(pressed("パーカー", "服")).toBe("true");
});

test("名前が空なら「あなた」と呼び、保存してからプロローグへ", async () => {
  saveMyProfile.mockResolvedValue({ ok: true });
  render(<Setup />);
  expect(screen.getByText("あなた")).toBeTruthy();
  press("この姿で始める");
  await vi.waitFor(() => expect(router.push).toHaveBeenCalledWith("/prologue"));
  expect(saveMyProfile).toHaveBeenCalledWith(defaultProfile);
});

test("マイページから直した時は、マイページに戻る", async () => {
  saveMyProfile.mockResolvedValue({ ok: true });
  render(<Setup edit />);
  press("この姿に直す");
  await vi.waitFor(() => expect(router.push).toHaveBeenCalledWith("/mypage"));
});

test("保存中は選び直せない", async () => {
  saveMyProfile.mockReturnValue(new Promise(() => {}));
  render(<Setup />);
  press("この姿で始める");
  await vi.waitFor(() => expect(nameInput().matches(":disabled")).toBe(true));
  expect(button("長め").matches(":disabled")).toBe(true);
});

test("別の人がログインしたら、前の人の姿は使わない", () => {
  saveProfile({ ...defaultProfile, name: "みほん" });
  claimProfile("a");
  expect(getProfile().name).toBe("みほん");
  claimProfile("b");
  expect(getProfile()).toEqual(defaultProfile);
});

test("保存できなければ、進まずに知らせる", async () => {
  saveMyProfile.mockResolvedValue({ ok: false });
  render(<Setup />);
  press("この姿で始める");
  expect((await screen.findByRole("alert")).textContent).toContain("保存できませんでした");
  expect(router.push).not.toHaveBeenCalled();
});

test("保存できない端末でも選べる", () => {
  // 途中から書けなくなっても、前の保存値には戻らない
  localStorage.setItem("profile", JSON.stringify(defaultProfile));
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

test("選んだ内容は絵に出る", () => {
  const picture = (change: Partial<typeof defaultProfile>) => {
    const cells: string[] = [];
    draw((...cell) => cells.push(cell.join()), { ...defaultProfile, ...change }, 4);
    return cells.join(";");
  };
  // 眼鏡の色は、眼鏡をかけた時だけ絵に出る
  expect(picture({ glasses: "round", frame: "#c9534d" })).not.toBe(picture({ glasses: "round" }));
  const base = picture({});
  const changes: Partial<typeof defaultProfile>[] = [
    { style: "bob" },
    { style: "long" },
    { style: "tail" },
    { style: "crop" },
    { style: "spiky" },
    { style: "part" },
    { style: "curly" },
    { build: "wide" },
    { glasses: "round" },
    { glasses: "square" },
    { item: "headphones" },
    { item: "incam" },
    { item: "badge" },
    { item: "laptop" },
    { item: "drink" },
    { wear: "hoodie" },
    { wear: "shirt" },
    { mood: "calm" },
    { mood: "sleepy" },
    { cloth: "#7fc8ff" },
  ];
  expect(new Set([base, ...changes.map(picture)]).size).toBe(changes.length + 1);
});

test("眼鏡の色は、眼鏡をかけた時だけ選べる", () => {
  render(<Setup />);
  expect(screen.queryByRole("button", { name: "眼鏡の色 1" })).toBeNull();
  press("四角", "眼鏡");
  press("眼鏡の色 3");
  expect(pressed("眼鏡の色 3")).toBe("true");
  // 「眼鏡」の次に出る
  const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
  expect(titles[titles.indexOf("眼鏡") + 1]).toBe("眼鏡の色");
});

test("名前は見た目の文字数で数え、絵文字を途中で割らない", () => {
  render(<Setup />);
  const input = screen.getByRole<HTMLInputElement>("textbox", { name: "名前" });
  fireEvent.change(input, { target: { value: "あいうえおかき𠮷くけ" } });
  expect(input.value).toBe("あいうえおかき𠮷");
  fireEvent.change(input, { target: { value: "1234567👩‍💻9" } });
  expect(input.value).toBe("1234567👩‍💻");
});
