import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import samplePublic from "@/nights/sample/public.json";
import sampleSecret from "@/nights/sample/secret.json";
import { parseNight } from "@/nights/parse";
import { Duty } from "./Duty";

const { night, secret } = parseNight(samplePublic, sampleSecret);
const { story, takeaway, review, par, talk, line } = secret.clear;

// 記録に失敗した返事を作る
vi.mock("./actions", () => ({
  askHint: vi.fn(),
  submitAnswer: vi.fn(async () => ({ kind: "cleared", saved: false, clear: { story, takeaway, review, par, talk, line } })),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));

test("記録できなかった時は、夜明けの会話中から知らせる", async () => {
  render(<Duty no={1} night={night} version="v" />);
  click(/^(会話を飛ばす|現場へ向かう)$/);
  click(/^予習を飛ばす/);
  click(/見本の手がかり1/);
  click(/^原因を特定する/);
  for (const choice of [/見本の原因A/, /見本の直し方A/]) {
    fireEvent.click(screen.getByRole("radio", { name: choice }));
    click(/^次へ/);
  }
  fireEvent.click(screen.getByRole("radio", { name: /見本のメモ1/ }));
  click(/^反映する/);

  expect((await screen.findByRole("alert")).textContent).toContain("記録できませんでした");
  expect(screen.getByText("ここに解決後の会話が入ります。")).toBeTruthy();
  expect(screen.getByRole("button", { name: "もう一度記録する" })).toBeTruthy();
});

test("記録できていない間は、別のタブの保存で開き直さない", async () => {
  render(<Duty no={1} night={night} version="v" />);
  click(/^(会話を飛ばす|現場へ向かう)$/);
  click(/^予習を飛ばす/);
  click(/見本の手がかり1/);
  click(/^原因を特定する/);
  for (const choice of [/見本の原因A/, /見本の直し方A/]) {
    fireEvent.click(screen.getByRole("radio", { name: choice }));
    click(/^次へ/);
  }
  fireEvent.click(screen.getByRole("radio", { name: /見本のメモ1/ }));
  click(/^反映する/);
  await screen.findByRole("alert");

  // このタブはクリアを保存しないので、残っているのは別のタブが書いたのと同じ、途中の記録
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "night:local:1" }));
  });
  expect(screen.getByRole("button", { name: "もう一度記録する" })).toBeTruthy();
});

test("記録できていない時の遊び直しは、消えることを伝える", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  render(<Duty no={1} night={night} version="v" />);
  click(/^(会話を飛ばす|現場へ向かう)$/);
  click(/^予習を飛ばす/);
  click(/見本の手がかり1/);
  click(/^原因を特定する/);
  for (const choice of [/見本の原因A/, /見本の直し方A/]) {
    fireEvent.click(screen.getByRole("radio", { name: choice }));
    click(/^次へ/);
  }
  fireEvent.click(screen.getByRole("radio", { name: /見本のメモ1/ }));
  click(/^反映する/);
  await screen.findByRole("alert");
  click(/^(会話を飛ばす|結果を見る)$/);

  click(/^もう一度この夜を遊ぶ/);
  expect(confirm.mock.calls[0]![0]).toContain("消えてしまいます");
  confirm.mockRestore();
});
