import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import samplePublic from "@/nights/sample/public.json";
import sampleSecret from "@/nights/sample/secret.json";
import { parseNight } from "@/nights/parse";
import { Duty } from "./Duty";

const { night } = parseNight(samplePublic, sampleSecret);

vi.mock("./actions", () => ({ askHint: vi.fn(), submitAnswer: vi.fn() }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const play = (props: { version?: string; owner?: string } = {}) => {
  cleanup();
  render(<Duty no={1} night={night} version="v" {...props} />);
};
const begin = () => {
  click(/^(会話を飛ばす|現場へ向かう)$/);
  click(/^予習を飛ばす/);
};

test("開き直すと続きから。夜が変わった時と、別の人は最初から", () => {
  play();
  begin();
  click(/見本の手がかり1/);

  play();
  expect(screen.getByRole("button", { name: "メモ (1)" })).toBeTruthy();

  play({ owner: "other" });
  expect(screen.queryByRole("button", { name: /^メモ/ })).toBeNull();
  play({ version: "v2" });
  expect(screen.queryByRole("button", { name: /^メモ/ })).toBeNull();
});

test("確かめてから、最初からやり直せる", () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  play();
  begin();
  click(/見本の手がかり1/);
  click(/最初からやり直す/);
  expect(screen.getByRole("button", { name: "メモ (1)" })).toBeTruthy();
  confirm.mockReturnValue(true);
  click(/最初からやり直す/);
  expect(screen.getByRole("button", { name: "メモ (0)" })).toBeTruthy();
  confirm.mockRestore();
});

test("言葉は、画面に出ているものだけ並び、タップで説明が出る", () => {
  const terms = [
    { word: "見本の手がかり1", note: "見本の説明" },
    { word: "どこにも無い言葉", note: "出ない" },
    // 作り物の中の英単語の一部には当てない
    { word: "xample", note: "出ない" },
  ];
  render(<Duty no={1} night={{ ...night, terms }} version="v" />);
  begin();
  expect(screen.queryByRole("button", { name: "どこにも無い言葉" })).toBeNull();
  expect(screen.queryByRole("button", { name: "xample" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "見本の手がかり1", expanded: false }));
  expect(screen.getByText("見本の説明")).toBeTruthy();
});
